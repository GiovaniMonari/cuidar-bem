import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  MercadoPagoConfig,
  Preference,
  Payment as MPPayment,
  PaymentRefund,
} from 'mercadopago';
import { v4 as uuidv4 } from 'uuid';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import { Withdrawal, WithdrawalDocument } from './schemas/withdrawal.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { BookingsService } from '../bookings/bookings.service';
import { CaregiversService } from '../caregivers/caregivers.service';
import { UsersService } from '../users/users.service';
import { EmailService } from '../email/email.service';
import { EmailProducer } from 'src/queue/email.producer';
import { JwtBlacklistService } from '../redis/jwt-blacklist.service';
import { RedisLockService } from '../redis/redis-lock.service';

const PLATFORM_FEE_PERCENT = 10;

@Injectable()
export class PaymentsService {
  private mpClient: MercadoPagoConfig;
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Withdrawal.name) private withdrawalModel: Model<WithdrawalDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private bookingsService: BookingsService,
    private caregiversService: CaregiversService,
    private usersService: UsersService,
    private emailProducer: EmailProducer,
    private jwtBlacklistService: JwtBlacklistService,
    private redisLockService: RedisLockService,
  ) {
    this.mpClient = new MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN || '',
    });
  }

  @Cron('*/5 * * * *')
  async processOverduePayments(): Promise<void> {
    const now = Date.now();
    await this.sendPaymentReminder(new Date(now - 30 * 60 * 1000));
    await this.banOverdueClient(new Date(now - 24 * 60 * 60 * 1000));
  }

  private async sendPaymentReminder(createdBefore: Date): Promise<void> {
    const payment: any = await this.paymentModel
      .findOneAndUpdate(
        {
          status: 'pending',
          createdAt: { $lte: createdBefore },
          paymentReminderSentAt: { $exists: false },
        },
        { $set: { paymentReminderSentAt: new Date() } },
        { new: true },
      )
      .populate('clientId', 'name email')
      .populate({ path: 'caregiverId', populate: { path: 'userId', select: 'name' } })
      .populate('bookingId');

    if (!payment) return;

    const client = payment.clientId;
    const caregiver = payment.caregiverId;
    const booking = payment.bookingId;
    if (!client?.email) return;

    try {
      await this.emailProducer.sendPaymentReminder({
        bookingId: booking?._id?.toString() || payment.bookingId.toString(),
        to: client.email,
        clientName: client.name || 'Cliente',
        caregiverName: caregiver?.userId?.name || 'Cuidador',
        amount: payment.amount,
        paymentUrl: payment.paymentUrl,
        bookingDate: booking?.startDate
          ? new Date(booking.startDate).toLocaleDateString('pt-BR')
          : 'seu atendimento',
        serviceType: booking?.serviceName || booking?.serviceType || 'Atendimento domiciliar',
      });
    } catch (error: any) {
      this.logger.warn(`Lembrete de pagamento não enfileirado: ${error.message}`);
    }
  }

  private async banOverdueClient(createdBefore: Date): Promise<void> {
    const payment: any = await this.paymentModel.findOneAndUpdate(
      {
        status: 'pending',
        createdAt: { $lte: createdBefore },
        overdueAccountBannedAt: { $exists: false },
      },
      { $set: { overdueAccountBannedAt: new Date() } },
      { new: true },
    );

    if (!payment) return;

    const user = await this.userModel.findOneAndUpdate(
      { _id: payment.clientId, moderationStatus: { $ne: 'banned' } },
      {
        $set: {
          isActive: false,
          moderationStatus: 'banned',
          banSource: 'automatic',
          banReason: 'Pagamento do atendimento não efetuado em até 24 horas.',
          bannedAt: new Date(),
          lastModerationAt: new Date(),
        },
      },
      { new: true },
    );

    if (user) {
      await this.jwtBlacklistService.addUser(user._id.toString(), 7 * 24 * 60 * 60);
      this.logger.warn(`Conta ${user.email} banida por pagamento pendente há mais de 24 horas.`);
    }
  }

  private calculateAmounts(totalAmount: number) {
    const platformFee = Math.round(totalAmount * PLATFORM_FEE_PERCENT) / 100;
    const caregiverAmount = Math.round((totalAmount - platformFee) * 100) / 100;
    return { platformFee, caregiverAmount };
  }

  private getNotificationUrl(): string | undefined {
    const backendUrl = process.env.BACKEND_URL;
    if (backendUrl && (backendUrl.startsWith('http://') || backendUrl.startsWith('https://'))) {
      return `${backendUrl}/api/payments/webhook`;
    }
    return undefined;
  }

  async createPayment(bookingId: string): Promise<PaymentDocument> {
    const booking = await this.bookingsService.findOne(bookingId);
    if (!booking) throw new NotFoundException('Agendamento não encontrado');

    const existing = await this.paymentModel.findOne({ bookingId });
    if (existing) return existing;

    // Usar os valores já calculados no booking
    const totalAmount = booking.totalAmount || 0;
    const hours = booking.durationHours || 1;

    const { platformFee, caregiverAmount } = this.calculateAmounts(totalAmount);
    const transactionId = `CB-${uuidv4().substring(0, 8).toUpperCase()}`;

    const caregiver = booking.caregiverId as any;
    const caregiverName = caregiver?.userId?.name || 'Cuidador';
    const clientUser = booking.clientId as any;

    // Descrição usando os novos campos
    const serviceName = booking.serviceName || booking.serviceType || 'Atendimento domiciliar';
    const durationLabel = booking.durationLabel || `${hours}h`;

    const checkoutUrl = `${process.env.FRONTEND_URL}/pagamento/checkout?booking=${bookingId}`;

    let mpPreferenceId = '';
    let mpPaymentUrl = '';

    try {
      const notificationUrl = this.getNotificationUrl();
      const preference = new Preference(this.mpClient);
      const mpPreference = await preference.create({
        body: {
          items: [
            {
              id: transactionId,
              title: `CuidarBem - ${serviceName}`,
              description: `${durationLabel} de cuidado com ${caregiverName}`,
              quantity: 1,
              unit_price: totalAmount,
              currency_id: 'BRL',
            },
          ],
          payer: {
            email: clientUser?.email || '',
            name: clientUser?.name || booking.clientName || '',
          },
          payment_methods: {
            // Temporariamente, manter apenas cartões de crédito no Checkout Pro.
            excluded_payment_types: [
              { id: 'bank_transfer' }, // Pix
              { id: 'ticket' }, // Boleto
              { id: 'debit_card' },
              { id: 'prepaid_card' },
            ],
          },
          back_urls: {
            success: `${process.env.FRONTEND_URL}/pagamento/sucesso?booking=${bookingId}`,
            failure: `${process.env.FRONTEND_URL}/pagamento/erro?booking=${bookingId}`,
            pending: `${process.env.FRONTEND_URL}/pagamento/pendente?booking=${bookingId}`,
          },
          auto_return: 'approved',
          external_reference: transactionId,
          statement_descriptor: 'CUIDARBEM',
          ...(notificationUrl ? { notification_url: notificationUrl } : {}),
        },
      });

      mpPreferenceId = mpPreference.id || '';
      mpPaymentUrl = mpPreference.init_point || mpPreference.sandbox_init_point || '';
      this.logger.log(`✅ Preferência MP criada: ${mpPreferenceId}`);
    } catch (error) {
      this.logger.warn(`⚠️ Mercado Pago indisponível`);
      this.logger.warn(`Usando checkout local: ${checkoutUrl}`);
    }

    const payment = new this.paymentModel({
      transactionId,
      bookingId: booking._id,
      clientId: clientUser?._id,
      caregiverId: caregiver?._id,
      amount: totalAmount,
      platformFee,
      caregiverAmount,
      status: 'pending',
      mpPreferenceId,
      paymentUrl: mpPaymentUrl || checkoutUrl,
      payerInfo: {
        email: clientUser?.email,
        name: clientUser?.name || booking.clientName,
      },
      history: [
        {
          status: 'pending',
          date: new Date(),
          description: 'Cobrança criada - aguardando pagamento',
        },
      ],
    });

    const saved = await payment.save();

    // Enviar email
    const start = new Date(booking.startDate);
    
    try {
      await this.emailProducer.sendPaymentPending({
        bookingId: bookingId,
        to: clientUser?.email,
        clientName: clientUser?.name || booking.clientName || 'Cliente',
        caregiverName,
        amount: totalAmount,
        paymentUrl: checkoutUrl,
        bookingDate: start.toLocaleDateString('pt-BR'),
        serviceType: serviceName,
      });
    } catch (emailError) {
      this.logger.warn(`⚠️ Email não enviado`);
    }

    this.logger.log(`💳 Pagamento ${transactionId} criado: R$ ${totalAmount}`);
    return saved;
  }

  // 2. O PROCESSADOR ASSÍNCRONO: Executado pelo PaymentsWorker em segundo plano (0.1.2)
  async processPaymentStatusChange(mpPaymentId: string): Promise<void> {
    this.logger.log(`⚙️ [Worker] Processando mudança de status do pagamento MP: ${mpPaymentId}`);
    
    const mpPaymentApi = new MPPayment(this.mpClient);

    try {
      // 1. Busca os dados em tempo real na API do MercadoPago (0.1.2)
      const mpPayment = await mpPaymentApi.get({ id: Number(mpPaymentId) });

      // 2. Localiza o registro do pagamento usando a referência externa gerada no checkout
      const payment = await this.paymentModel.findOne({
        transactionId: mpPayment.external_reference,
      });

      if (!payment) {
        this.logger.warn(`[Worker] Pagamento não encontrado no banco: ${mpPayment.external_reference}`);
        return;
      }

      // 3. IDEMPOTÊNCIA EM NÍVEL DE BANCO: estados finais não podem ser sobrescritos
      // por notificações atrasadas (ex.: aprovação chegando depois de um estorno).
      if (['refunded', 'cancelled', 'released'].includes(payment.status)) {
        this.logger.log(
          `✨ [Worker] O pagamento ${payment.transactionId} já está em estado final (${payment.status}). Abortando.`,
        );
        return;
      }

      if (payment.status === 'held' && mpPayment.status === 'approved') {
        this.logger.log(`✨ [Worker] O pagamento ${payment.transactionId} já estava marcado como aprovado/retido. Abortando.`);
        return;
      }

      payment.mpPaymentId = String(mpPayment.id);
      payment.mpStatus = mpPayment.status;

      // 4. Se foi aprovado, executa as alterações e notificações em cascata (0.1.6)
      if (mpPayment.status === 'approved') {
        const booking = await this.bookingsService.findOne(
          payment.bookingId.toString(),
        );

        payment.status = 'held';
        payment.paidAt = new Date();
        payment.history.push({
          status: payment.status,
          date: new Date(),
          description: 'Pagamento aprovado - valor retido na plataforma (Processado via Fila)',
        });

        const clientUser = booking?.clientId as any;
        const caregiver = booking?.caregiverId as any;

        // Dispara o e-mail de confirmação usando o produtor da fila que consertamos (0.1.2, 0.1.5)
        await this.emailProducer.sendPaymentConfirmed({
          to: clientUser?.email,
          clientName: clientUser?.name || 'Cliente',
          caregiverName: caregiver?.userId?.name || 'Cuidador',
          amount: payment.amount,
          bookingDate: new Date(booking?.startDate).toLocaleDateString('pt-BR'),
        });

        this.logger.log(`✅ [Worker] Pagamento ${payment.transactionId} aprovado, retido e e-mail enfileirado.`);
      } 
      else if (mpPayment.status === 'rejected') {
        payment.status = 'failed';
        payment.history.push({
          status: 'failed',
          date: new Date(),
          description: 'Pagamento rejeitado pelo MercadoPago',
        });
      } 
      else if (mpPayment.status === 'pending') {
        payment.history.push({
          status: 'pending',
          date: new Date(),
          description: 'Pagamento pendente de confirmação',
        });
      }
      else if (['refunded', 'charged_back'].includes(String(mpPayment.status))) {
        payment.status = 'refunded';
        payment.refundedAt = payment.refundedAt || new Date();
        payment.history.push({
          status: 'refunded',
          date: new Date(),
          description:
            mpPayment.status === 'charged_back'
              ? 'Pagamento estornado por chargeback no Mercado Pago'
              : 'Pagamento estornado no Mercado Pago',
        });
      }

      // Salva as alterações no banco com segurança
      await payment.save();

    } catch (error: any) {
      this.logger.error(`❌ [Worker Error] Falha crítica ao processar pagamento MP ${mpPaymentId}: ${error.message}`);
      // Disparamos o throw aqui para o BullMQ saber que falhou e tentar novamente via backoff exponencial (0.1.5)
      throw error; 
    }
  }
  
  async findByBooking(bookingId: string): Promise<PaymentDocument | null> {
    let payment: any = await this.paymentModel.findOne({ bookingId });
    if (!payment) {
      try {
        payment = await this.createPayment(bookingId);
      } catch (err: any) {
        this.logger.warn(`Auto-criação de pagamento falhou para booking ${bookingId}: ${err.message}`);
      }
    }
    return payment;
  }

<<<<<<< HEAD
  async findExistingByBooking(
    bookingId: string,
  ): Promise<PaymentDocument | null> {
    return this.paymentModel.findOne({ bookingId });
  }

  async findByBookingForUser(
    bookingId: string,
    userId: string,
    role: string,
  ): Promise<PaymentDocument | null> {
    const booking = await this.bookingsService.findOne(bookingId);
    if (!booking) throw new NotFoundException('Agendamento não encontrado');

    this.assertBookingParticipant(booking, userId, role);
    return this.paymentModel.findOne({ bookingId });
  }

  async ensurePaymentForUser(
    bookingId: string,
    userId: string,
    role: string,
  ): Promise<PaymentDocument> {
    const booking = await this.bookingsService.findOne(bookingId);
    if (!booking) throw new NotFoundException('Agendamento não encontrado');

    this.assertCanCreatePayment(booking, userId, role);
    return this.createPayment(bookingId);
  }

  private assertBookingParticipant(
    booking: any,
    userId: string,
    role: string,
  ) {
    const client = booking?.clientId as any;
    const caregiverUser = (booking?.caregiverId as any)?.userId;
    const clientId = client?._id?.toString() || client?.toString?.();
    const caregiverUserId = caregiverUser?._id?.toString();

    if (role === 'admin' || clientId === userId || caregiverUserId === userId) {
      return;
    }

    throw new ForbiddenException(
      'Sem permissão para acessar este pagamento.',
    );
  }

  private assertCanCreatePayment(booking: any, userId: string, role: string) {
    const client = booking?.clientId as any;
    const clientId = client?._id?.toString() || client?.toString?.();

    if (role === 'admin' || clientId === userId) return;

    throw new ForbiddenException(
      'Sem permissão para gerar cobrança deste agendamento.',
    );
  }

  async generatePixPayment(
    bookingId: string,
    userId: string,
    role: string,
  ): Promise<PaymentDocument> {
    const bookingForAuth = await this.bookingsService.findOne(bookingId);
    if (!bookingForAuth) throw new NotFoundException('Agendamento não encontrado');
    this.assertCanCreatePayment(bookingForAuth, userId, role);

    const payment: any = await this.findByBooking(bookingId);
    if (!payment) throw new NotFoundException('Pagamento não encontrado');

    if (payment.qrCode && payment.qrCodeBase64 && payment.status === 'pending') {
      return payment;
    }

    const booking = await this.bookingsService.findOne(bookingId);
    if (!booking) throw new NotFoundException('Agendamento não encontrado');

    const clientUser = booking.clientId as any;
    const clientNameParts = (clientUser?.name || booking.clientName || 'Cliente').split(' ');
    const firstName = clientNameParts[0] || 'Cliente';
    const lastName = clientNameParts.slice(1).join(' ') || 'CuidarBem';
    const email = clientUser?.email || 'financeiro@cuidarbem.com';

    try {
      const notificationUrl = this.getNotificationUrl();
      const mpPaymentApi = new MPPayment(this.mpClient);
      const mpResponse = await mpPaymentApi.create({
        body: {
          transaction_amount: Number(payment.amount),
          description: `CuidarBem - ${booking.serviceName || booking.serviceType || 'Atendimento'}`,
          payment_method_id: 'pix',
          payer: {
            email,
            first_name: firstName,
            last_name: lastName,
          },
          external_reference: payment.transactionId,
          ...(notificationUrl ? { notification_url: notificationUrl } : {}),
        },
      });

      const qrCode = mpResponse.point_of_interaction?.transaction_data?.qr_code || '';
      const qrCodeBase64 = mpResponse.point_of_interaction?.transaction_data?.qr_code_base64 || '';
      const mpPaymentId = String(mpResponse.id || '');

      payment.mpPaymentId = mpPaymentId;
      payment.mpStatus = mpResponse.status || 'pending';
      payment.qrCode = qrCode;
      payment.qrCodeBase64 = qrCodeBase64;
      payment.history.push({
        status: 'pending',
        date: new Date(),
        description: 'Cobrança PIX gerada com sucesso via Mercado Pago',
      });

      await payment.save();
      this.logger.log(`✅ PIX Mercado Pago criado para booking ${bookingId}: ID ${mpPaymentId}`);
    } catch (error: any) {
      this.logger.error(`❌ Erro ao gerar PIX no Mercado Pago: ${error.message}`);
      let userFriendlyMessage = error.message || 'Não foi possível gerar a cobrança PIX no Mercado Pago.';

      if (
        typeof error.message === 'string' &&
        (error.message.includes('without key enabled') || error.message.includes('Collector user'))
      ) {
        userFriendlyMessage =
          'A conta do Mercado Pago cadastrada ainda não possui uma Chave PIX cadastrada. Cadastre uma chave PIX (CPF/CNPJ, e-mail ou aleatória) no painel do Mercado Pago para habilitar o PIX direto, ou clique em "Pagar no Mercado Pago (Cartão/Boleto)" acima.';
      }

      throw new BadRequestException(userFriendlyMessage);
    }

    return payment;
  }
=======
>>>>>>> db5c5e72aca26033211bb04d5c59cd7bb70894b6

  async findByUser(userId: string, role: string) {
    const query = role === 'client' ? { clientId: userId } : { caregiverId: userId };
    return this.paymentModel
      .find(query)
      .populate('bookingId')
      .sort({ createdAt: -1 });
  }

  async requestWithdrawal(
    caregiverId: string,
    requestedAmount: number,
    idempotencyKey?: string,
  ) {
    const amount = Math.round(Number(requestedAmount) * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('Valor de saque inválido.');
    }

    // O lock serializa saques do mesmo cuidador entre requisições e instâncias.
    // Sem ele, duas requisições simultâneas passariam pelo mesmo saldo.
    const lockResource = `withdrawal:${caregiverId}`;
    let lockValue: string;
    try {
      lockValue = await this.redisLockService.acquireWithRetry(
        lockResource,
        15000,
      );
    } catch {
      throw new ServiceUnavailableException(
        'Não foi possível processar o saque agora. Tente novamente em instantes.',
      );
    }

    try {
      if (idempotencyKey) {
        const existing = await this.withdrawalModel.findOne({
          caregiverId,
          idempotencyKey,
        });
        if (existing) return existing;
      }

      const balance = await this.getWithdrawalBalance(caregiverId);
      const caregiver = balance.caregiver;
      const payoutAccount = caregiver.payoutAccount;
      if (!payoutAccount) {
        throw new BadRequestException('Configure um método de saque antes de solicitar um saque.');
      }
      if (payoutAccount.method === 'mercado_pago' && !caregiver.mercadoPago?.userId) {
        throw new BadRequestException('Conecte sua conta Mercado Pago antes de solicitar um saque.');
      }
      if (payoutAccount.method === 'pix' && (!payoutAccount.pixKeyType || !payoutAccount.pixKey)) {
        throw new BadRequestException('Informe sua chave Pix antes de solicitar um saque.');
      }

      const available = balance.available;
      if (amount > available) {
        throw new BadRequestException(`Saldo disponível para saque: R$ ${available.toFixed(2)}.`);
      }

      const withdrawal = new this.withdrawalModel({
        caregiverId: caregiver.userId,
        amount,
        method: payoutAccount.method,
        payoutAccount: {
          method: payoutAccount.method,
          pixKeyType: payoutAccount.pixKeyType,
          pixKey: payoutAccount.pixKey,
        },
        status: 'pending',
        ...(idempotencyKey ? { idempotencyKey } : {}),
      });

      try {
        return await withdrawal.save();
      } catch (error: any) {
        // Corrida entre instâncias com a mesma chave: devolve o saque já criado.
        if (error?.code === 11000 && idempotencyKey) {
          const existing = await this.withdrawalModel.findOne({
            caregiverId,
            idempotencyKey,
          });
          if (existing) return existing;
        }
        throw error;
      }
    } finally {
      await this.redisLockService.release(lockResource, lockValue);
    }
  }

  async getWithdrawalBalance(caregiverId: string) {
    const caregiver = await this.caregiversService.findByUserId(caregiverId);
    const caregiverUserId = (caregiver.userId as any)?._id || caregiver.userId;
    const released = await this.paymentModel.aggregate([
      { $match: { caregiverId: caregiver._id, status: 'released' } },
      { $group: { _id: null, total: { $sum: '$caregiverAmount' } } },
    ]);
    const requested = await this.withdrawalModel.aggregate([
      {
        $match: {
          caregiverId: caregiverUserId,
          status: { $in: ['pending', 'processing', 'completed'] },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const available = Math.round(
      ((released[0]?.total || 0) - (requested[0]?.total || 0)) * 100,
    ) / 100;

    return {
      available: Math.max(0, available),
      payoutConfigured: Boolean(
        caregiver.payoutAccount &&
        (caregiver.payoutAccount.method === 'pix'
          ? caregiver.payoutAccount.pixKeyType && caregiver.payoutAccount.pixKey
          : caregiver.mercadoPago?.userId),
      ),
      caregiver,
    };
  }

  async simulatePayment(
    bookingId: string,
    userId: string,
    role: string,
  ): Promise<PaymentDocument> {
    if (process.env.NODE_ENV === 'production') {
      throw new NotFoundException('Simulação de pagamento desabilitada.');
    }

    const booking = await this.bookingsService.findOne(bookingId);
    if (!booking) throw new NotFoundException('Agendamento não encontrado');
    this.assertCanCreatePayment(booking, userId, role);

    let payment: any = await this.findByBooking(bookingId);
    if (!payment) throw new NotFoundException('Pagamento não encontrado');

    payment.status = 'held';
    payment.paidAt = new Date();
    payment.mpStatus = 'approved';
    payment.mpPaymentId = `SIM-${Date.now()}`;
    payment.history.push({
      status: payment.status,
      date: new Date(),
      description: '(Simulado) Pagamento aprovado e retido',
    });

    await payment.save();

    const clientUser = booking?.clientId as any;
    const caregiver = booking?.caregiverId as any;

    if (clientUser?.email) {
      try {
        await this.emailProducer.sendPaymentConfirmed({
          to: clientUser.email,
          clientName: clientUser.name || 'Cliente',
          caregiverName: caregiver?.userId?.name || 'Cuidador',
          amount: payment.amount,
          bookingDate: new Date(booking?.startDate).toLocaleDateString('pt-BR'),
        });
      } catch (err: any) {
        this.logger.warn(`Email de confirmação de pagamento não enviado: ${err.message}`);
      }
    }

    return payment;
  }

  async releasePayment(bookingId: string): Promise<PaymentDocument | null> {
    const payment = await this.paymentModel.findOne({ bookingId });
    if (!payment) return null;

    if (payment.status === 'held' || payment.status === 'paid') {
      payment.status = 'released';
      payment.releasedAt = new Date();
      payment.history.push({
        status: 'released',
        date: new Date(),
        description: 'Pagamento liberado para o cuidador',
      });
      return await payment.save();
    }
    return payment;
  }

  async refundPayment(bookingId: string): Promise<PaymentDocument | null> {
    // O lock evita dois estornos simultâneos para o mesmo agendamento.
    return this.redisLockService.withLock(
      `refund:${bookingId}`,
      async () => {
        const payment = await this.paymentModel.findOne({ bookingId });
        if (!payment) return null;
        if (payment.status === 'refunded') return payment;
        if (!['pending', 'paid', 'held'].includes(payment.status)) {
          return payment;
        }

        const mpPaymentId = String(payment.mpPaymentId || '');
        const shouldRefundOnMp =
          ['paid', 'held'].includes(payment.status) &&
          mpPaymentId.length > 0 &&
          !mpPaymentId.startsWith('SIM-');

        if (shouldRefundOnMp) {
          try {
            const refund = new PaymentRefund(this.mpClient);
            await refund.total({ payment_id: Number(mpPaymentId) });
          } catch (error: any) {
            this.logger.error(
              `❌ Estorno no Mercado Pago falhou para ${payment.transactionId}: ${error?.message || error}`,
            );
            throw new BadRequestException(
              'Não foi possível estornar o pagamento no Mercado Pago. Tente novamente em instantes.',
            );
          }
        }

        payment.status = 'refunded';
        payment.refundedAt = new Date();
        payment.history.push({
          status: 'refunded',
          date: new Date(),
          description: shouldRefundOnMp
            ? 'Pagamento estornado no Mercado Pago e devolvido ao cliente'
            : 'Pagamento cancelado sem cobrança efetivada no Mercado Pago',
        });
        return await payment.save();
      },
      15000,
    );
  }
}
