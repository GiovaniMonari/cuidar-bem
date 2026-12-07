jest.mock('uuid', () => ({
  v4: jest.fn(() => 'test-uuid'),
}));

jest.mock('mercadopago', () => ({
  MercadoPagoConfig: jest.fn(),
  Preference: jest.fn(),
  Payment: jest.fn(),
  PaymentRefund: jest.fn(),
}));

import { PaymentsController } from './payments.controller';

describe('PaymentsController', () => {
  const paymentsService = {
    findByBookingForUser: jest.fn(),
  };
  const queue = { add: jest.fn().mockResolvedValue({ id: 'job-1' }) };
  let controller: PaymentsController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new PaymentsController(
      paymentsService as any,
      {} as any,
      queue as any,
    );
  });

  it('enqueues different notifications for the same payment', async () => {
    await controller.handleWebhook({
      id: 'notif-1',
      type: 'payment',
      data: { id: '999' },
    });
    await controller.handleWebhook({
      id: 'notif-2',
      type: 'payment',
      data: { id: '999' },
    });

    expect(queue.add).toHaveBeenNthCalledWith(
      1,
      'process-payment-update',
      { paymentId: '999' },
      { jobId: 'mp-999-notif-1' },
    );
    expect(queue.add).toHaveBeenNthCalledWith(
      2,
      'process-payment-update',
      { paymentId: '999' },
      { jobId: 'mp-999-notif-2' },
    );
  });

  it('deduplicates retries of the exact same notification', async () => {
    await controller.handleWebhook({
      id: 'notif-1',
      type: 'payment',
      data: { id: '999' },
    });
    await controller.handleWebhook({
      id: 'notif-1',
      type: 'payment',
      data: { id: '999' },
    });

    expect(queue.add).toHaveBeenNthCalledWith(
      1,
      'process-payment-update',
      { paymentId: '999' },
      { jobId: 'mp-999-notif-1' },
    );
    expect(queue.add).toHaveBeenNthCalledWith(
      2,
      'process-payment-update',
      { paymentId: '999' },
      { jobId: 'mp-999-notif-1' },
    );
  });

  it('reads payments through the participant-aware, read-only lookup', async () => {
    await controller.findByBooking('booking-1', {
      user: { userId: 'user-1', role: 'client' },
    });

    expect(paymentsService.findByBookingForUser).toHaveBeenCalledWith(
      'booking-1',
      'user-1',
      'client',
    );
  });
});
