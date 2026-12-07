jest.mock('uuid', () => ({
  v4: jest.fn(() => 'test-uuid'),
}));

jest.mock('mercadopago', () => ({
  MercadoPagoConfig: jest.fn(),
  Preference: jest.fn(),
  Payment: jest.fn(),
  PaymentRefund: jest.fn(),
}));

import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PaymentRefund } from 'mercadopago';
import { PaymentsService } from './payments.service';

function makeService(overrides: Record<string, any> = {}) {
  const deps: Record<string, any> = {
    paymentModel: {},
    withdrawalModel: {},
    userModel: {},
    bookingsService: {},
    caregiversService: {},
    usersService: {},
    emailProducer: {},
    jwtBlacklistService: {},
    redisLockService: {
      acquireWithRetry: jest.fn().mockResolvedValue('lock'),
      release: jest.fn().mockResolvedValue(undefined),
      withLock: jest.fn(async (_resource: string, fn: () => Promise<any>) => fn()),
    },
    ...overrides,
  };

  return {
    service: new PaymentsService(
      deps.paymentModel,
      deps.withdrawalModel,
      deps.userModel,
      deps.bookingsService,
      deps.caregiversService,
      deps.usersService,
      deps.emailProducer,
      deps.jwtBlacklistService,
      deps.redisLockService,
    ),
    deps,
  };
}

describe('PaymentsService', () => {
  it('returns an existing payment without creating a duplicate charge', async () => {
    const existingPayment = { _id: 'payment-1', status: 'pending' };
    const { service, deps } = makeService({
      bookingsService: {
        findOne: jest.fn().mockResolvedValue({ _id: 'booking-1', totalAmount: 100 }),
      },
      paymentModel: {
        findOne: jest.fn().mockResolvedValue(existingPayment),
      },
    });

    await expect(service.createPayment('booking-1')).resolves.toBe(existingPayment);
    expect(deps.paymentModel.findOne).toHaveBeenCalledWith({ bookingId: 'booking-1' });
  });

  it('calculates the 10 percent platform fee and caregiver amount', () => {
    const { service } = makeService();

    expect((service as any).calculateAmounts(123.45)).toEqual({
      platformFee: 12.35,
      caregiverAmount: 111.1,
    });
  });

  it('returns a webhook URL only for absolute backend URLs', () => {
    const { service } = makeService();

    process.env.BACKEND_URL = 'https://api.example.com';
    expect((service as any).getNotificationUrl()).toBe(
      'https://api.example.com/api/payments/webhook',
    );

    process.env.BACKEND_URL = 'api.example.com';
    expect((service as any).getNotificationUrl()).toBeUndefined();
    delete process.env.BACKEND_URL;
  });
});

describe('PaymentsService authorization', () => {
  it('does not let a stranger read the payment of a booking', async () => {
    const { service } = makeService({
      bookingsService: {
        findOne: jest.fn().mockResolvedValue({
          _id: 'booking-1',
          clientId: { _id: 'client-1' },
          caregiverId: { _id: 'caregiver-1', userId: { _id: 'care-user' } },
        }),
      },
    });

    await expect(
      service.findByBookingForUser('booking-1', 'stranger', 'client'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('never creates a payment in the read-only lookup', async () => {
    const paymentModel = { findOne: jest.fn().mockResolvedValue(null) };
    const { service } = makeService({
      bookingsService: {
        findOne: jest.fn().mockResolvedValue({
          _id: 'booking-1',
          clientId: { _id: 'client-1' },
          caregiverId: { _id: 'caregiver-1', userId: { _id: 'care-user' } },
        }),
      },
      paymentModel,
    });
    (service as any).createPayment = jest.fn();

    await expect(
      service.findByBookingForUser('booking-1', 'care-user', 'caregiver'),
    ).resolves.toBeNull();
    expect((service as any).createPayment).not.toHaveBeenCalled();
  });

  it('blocks payment simulation in production', async () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const { service } = makeService();

    await expect(
      service.simulatePayment('booking-1', 'client-1', 'client'),
    ).rejects.toBeInstanceOf(NotFoundException);

    process.env.NODE_ENV = previous;
  });

  it('blocks payment simulation for a client who does not own the booking', async () => {
    const { service } = makeService({
      bookingsService: {
        findOne: jest.fn().mockResolvedValue({
          _id: 'booking-1',
          clientId: { _id: 'client-1' },
          caregiverId: { _id: 'caregiver-1', userId: { _id: 'care-user' } },
        }),
      },
    });

    await expect(
      service.simulatePayment('booking-1', 'other-client', 'client'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('PaymentsService refunds', () => {
  const paymentBase = (): any => ({
    status: 'held',
    mpPaymentId: '12345',
    transactionId: 'CB-1',
    refundedAt: undefined as Date | undefined,
    history: [] as any[],
    save: jest.fn(async function (this: any) {
      return this;
    }),
  });

  it('refunds the charge in Mercado Pago before marking it refunded', async () => {
    const total = jest.fn().mockResolvedValue({ id: 1 });
    (PaymentRefund as unknown as jest.Mock).mockImplementation(() => ({ total }));
    const payment = paymentBase();
    const { service } = makeService({
      paymentModel: { findOne: jest.fn().mockResolvedValue(payment) },
    });

    const result = await service.refundPayment('booking-1');

    expect(total).toHaveBeenCalledWith({ payment_id: 12345 });
    expect(result.status).toBe('refunded');
    expect(payment.refundedAt).toBeInstanceOf(Date);
    expect(payment.save).toHaveBeenCalled();
  });

  it('keeps the payment held when the Mercado Pago refund fails', async () => {
    (PaymentRefund as unknown as jest.Mock).mockImplementation(() => ({
      total: jest.fn().mockRejectedValue(new Error('mp down')),
    }));
    const payment = paymentBase();
    const { service } = makeService({
      paymentModel: { findOne: jest.fn().mockResolvedValue(payment) },
    });

    await expect(service.refundPayment('booking-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(payment.status).toBe('held');
    expect(payment.save).not.toHaveBeenCalled();
  });

  it('does not call Mercado Pago for a pending local payment', async () => {
    const total = jest.fn();
    (PaymentRefund as unknown as jest.Mock).mockImplementation(() => ({ total }));
    const payment = paymentBase();
    payment.status = 'pending';
    payment.mpPaymentId = '';
    const { service } = makeService({
      paymentModel: { findOne: jest.fn().mockResolvedValue(payment) },
    });

    const result = await service.refundPayment('booking-1');

    expect(total).not.toHaveBeenCalled();
    expect(result.status).toBe('refunded');
  });

  it('is idempotent for an already refunded payment', async () => {
    const total = jest.fn();
    (PaymentRefund as unknown as jest.Mock).mockImplementation(() => ({ total }));
    const payment = paymentBase();
    payment.status = 'refunded';
    const { service } = makeService({
      paymentModel: { findOne: jest.fn().mockResolvedValue(payment) },
    });

    await expect(service.refundPayment('booking-1')).resolves.toBe(payment);
    expect(total).not.toHaveBeenCalled();
  });
});

describe('PaymentsService withdrawals', () => {
  function buildWithdrawals(initialBalance = 100) {
    const withdrawals: any[] = [];
    const withdrawalModel: any = jest.fn((data: any) => ({
      ...data,
      save: jest.fn(async () => {
        withdrawals.push(data);
        return data;
      }),
    }));
    withdrawalModel.findOne = jest.fn(async (query: any) => {
      return (
        withdrawals.find(
          (item) =>
            item.caregiverId === query.caregiverId &&
            item.idempotencyKey === query.idempotencyKey,
        ) || null
      );
    });
    withdrawalModel.aggregate = jest.fn(async () => {
      const total = withdrawals
        .filter((item) => ['pending', 'processing', 'completed'].includes(item.status))
        .reduce((sum, item) => sum + item.amount, 0);
      return total ? [{ total }] : [];
    });

    const paymentModel = {
      aggregate: jest.fn().mockResolvedValue([{ total: initialBalance }]),
    };
    const caregiver = {
      _id: 'caregiver-1',
      userId: 'user-1',
      payoutAccount: { method: 'pix', pixKeyType: 'cpf', pixKey: '123456789' },
      mercadoPago: { userId: 'mp-1' },
    };
    const caregiversService = {
      findByUserId: jest.fn().mockResolvedValue(caregiver),
    };

    return { withdrawals, withdrawalModel, paymentModel, caregiversService };
  }

  it('serializes withdrawals so the same balance cannot be withdrawn twice', async () => {
    const { withdrawals, withdrawalModel, paymentModel, caregiversService } =
      buildWithdrawals(100);
    const { service, deps } = makeService({
      withdrawalModel,
      paymentModel,
      caregiversService,
    });

    await service.requestWithdrawal('user-1', 100);

    await expect(
      service.requestWithdrawal('user-1', 100),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(withdrawals).toHaveLength(1);
    expect(deps.redisLockService.acquireWithRetry).toHaveBeenCalledWith(
      'withdrawal:user-1',
      15000,
    );
    expect(deps.redisLockService.release).toHaveBeenCalledWith(
      'withdrawal:user-1',
      'lock',
    );
  });

  it('returns the same withdrawal for a repeated idempotency key', async () => {
    const { withdrawals, withdrawalModel, paymentModel, caregiversService } =
      buildWithdrawals(100);
    const { service } = makeService({
      withdrawalModel,
      paymentModel,
      caregiversService,
    });

    const first = await service.requestWithdrawal('user-1', 100, 'key-1');
    const second = await service.requestWithdrawal('user-1', 100, 'key-1');

    expect(second).toBe(first);
    expect(withdrawals).toHaveLength(1);
  });

  it('fails safely when the lock cannot be acquired', async () => {
    const { withdrawalModel, paymentModel, caregiversService } = buildWithdrawals();
    const redisLockService = {
      acquireWithRetry: jest.fn().mockRejectedValue(new Error('redis down')),
      release: jest.fn(),
    };
    const { service } = makeService({
      withdrawalModel,
      paymentModel,
      caregiversService,
      redisLockService,
    });

    await expect(
      service.requestWithdrawal('user-1', 10),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
