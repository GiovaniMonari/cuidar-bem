import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService check-in validation', () => {
  const bookingModel = { findById: jest.fn() };
  const emailProducer = {};
  const chatService = {};
  let service: BookingsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BookingsService(
      bookingModel as any,
      emailProducer as any,
      chatService as any,
      {} as any,
    );
  });

  it('allows check-in only for caregivers', async () => {
    await expect(service.checkIn('booking-1', 'user-1', 'client', -23.5, -46.6)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(bookingModel.findById).not.toHaveBeenCalled();
  });

  it('rejects missing or non-finite coordinates before database access', async () => {
    await expect(service.checkIn('booking-1', 'user-1', 'caregiver', NaN, -46.6)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.checkIn('booking-1', 'user-1', 'caregiver', -23.5, Infinity)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(bookingModel.findById).not.toHaveBeenCalled();
  });
});

describe('BookingsService create pricing', () => {
  const dto: any = {
    caregiverId: 'caregiver-1',
    serviceType: 'cuidado_basico_idoso',
    durationKey: 'turno',
    durationHours: 6,
    pricePerHour: 35,
    // Valores manipulados pelo cliente: devem ser ignorados.
    totalAmount: 0.01,
    discount: 999,
    startDate: '2026-12-20T08:00:00',
    endDate: '2026-12-20T14:00:00',
    address: 'Rua Teste, 100',
    addressLat: -23.5,
    addressLon: -46.6,
    patientName: 'Paciente',
    patientAge: 75,
    serviceConsentAccepted: true,
    clientName: 'Cliente',
    clientPhone: '(11) 99999-9999',
  };

  const pricing = {
    pricePerHour: 35,
    hours: 6,
    discount: 0,
    totalAmount: 210,
    duration: { key: 'turno', label: 'Turno (6h)', hours: 6 },
    service: { key: 'cuidado_basico_idoso', name: 'Cuidado Básico para Idosos' },
  };

  const caregiver = {
    _id: 'caregiver-1',
    isAvailable: true,
    professionalVerification: { status: 'approved' },
    servicePrices: [
      { serviceKey: 'cuidado_basico_idoso', pricePerHour: 35, isAvailable: true },
    ],
    availabilityCalendar: [
      {
        date: '2026-12-20',
        timeRanges: [{ startTime: '08:00', endTime: '18:00' }],
        isAvailable: true,
      },
    ],
  };

  function buildService() {
    let createdData: any;
    const bookingModel: any = jest.fn((data: any) => {
      createdData = data;
      const doc: any = { ...data, _id: 'booking-1' };
      doc.save = jest.fn(async () => {
        doc.clientId = {
          _id: 'client-1',
          name: 'Cliente',
          email: 'cliente@example.com',
        };
        doc.caregiverId = {
          _id: 'caregiver-1',
          userId: {
            _id: 'care-user',
            name: 'Cuidador',
            email: 'cuidador@example.com',
          },
        };
        doc.populate = jest.fn().mockResolvedValue(doc);
        return doc;
      });
      return doc;
    });
    bookingModel.findOne = jest.fn().mockResolvedValue(null);
    bookingModel.find = jest.fn().mockResolvedValue([]);
    bookingModel.db = {
      model: jest.fn().mockReturnValue({
        findById: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(caregiver),
        }),
      }),
    };

    const servicesService = {
      calculatePrice: jest.fn().mockResolvedValue(pricing),
    };
    const emailProducer = {
      sendNewBookingRequest: jest.fn().mockResolvedValue(undefined),
      sendBookingConfirmationClient: jest.fn().mockResolvedValue(undefined),
    };

    const service = new BookingsService(
      bookingModel as any,
      emailProducer as any,
      {} as any,
      servicesService as any,
    );

    return { service, bookingModel, servicesService, getCreatedData: () => createdData };
  }

  it('recalculates totalAmount and discount from the server-side catalog', async () => {
    const { service, servicesService, getCreatedData } = buildService();

    const saved: any = await service.create('client-1', dto, {
      name: 'Cliente',
    } as any);

    expect(servicesService.calculatePrice).toHaveBeenCalledWith(
      'cuidado_basico_idoso',
      'turno',
      35,
    );
    expect(getCreatedData()).toEqual(
      expect.objectContaining({
        pricePerHour: 35,
        durationHours: 6,
        discount: 0,
        totalAmount: 210,
        serviceName: 'Cuidado Básico para Idosos',
      }),
    );
    expect(saved.totalAmount).toBe(210);
  });

  it('rejects a duration that does not match the service catalog', async () => {
    const { service, servicesService } = buildService();
    servicesService.calculatePrice.mockResolvedValue({
      ...pricing,
      hours: 12,
      duration: { ...pricing.duration, hours: 12 },
    });

    await expect(
      service.create('client-1', dto, { name: 'Cliente' } as any),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('BookingsService authorization and status machine', () => {
  const booking = {
    _id: 'booking-1',
    status: 'completed',
    clientId: { _id: 'client-1', name: 'Cliente' },
    caregiverId: {
      _id: 'caregiver-1',
      userId: { _id: 'care-user', name: 'Cuidador' },
    },
    save: jest.fn(),
  };

  function buildService() {
    const bookingModel = {
      findById: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(booking),
        }),
      }),
    };
    const service = new BookingsService(
      bookingModel as any,
      {} as any,
      {} as any,
      {} as any,
    );
    return { service, bookingModel };
  }

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('only lets the client, the caregiver or an admin read a booking', async () => {
    const { service } = buildService();
    (service as any).findOne = jest.fn().mockResolvedValue(booking);

    await expect(
      service.findOneForUser('booking-1', 'stranger', 'client'),
    ).rejects.toBeInstanceOf(ForbiddenException);

    await expect(
      service.findOneForUser('booking-1', 'client-1', 'client'),
    ).resolves.toBe(booking);
    await expect(
      service.findOneForUser('booking-1', 'care-user', 'caregiver'),
    ).resolves.toBe(booking);
    await expect(
      service.findOneForUser('booking-1', 'admin-1', 'admin'),
    ).resolves.toBe(booking);
  });

  it('blocks a completed booking from being cancelled (which would refund)', async () => {
    const { service } = buildService();

    await expect(
      service.updateStatus('booking-1', 'client-1', 'cancelled', 'client'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(booking.save).not.toHaveBeenCalled();
  });
});
