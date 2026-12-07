import { Controller, Post, Body, HttpCode, HttpStatus, Logger, UseGuards, Get, Param, Req, Res, Headers } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PAYMENTS_QUEUE } from '../queue/queue.constants';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { CreateWithdrawalDto } from './dto/create-withdrawal.dto';
import { MercadoPagoOAuthService } from './mercado-pago-oauth.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  private readonly logger = new Logger(PaymentsController.name);

  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly mercadoPagoOAuthService: MercadoPagoOAuthService,
    // 📦 Injeta a fila de pagamentos do BullMQ de forma correta
    @InjectQueue(PAYMENTS_QUEUE) private readonly paymentsQueue: Queue,
  ) {}

  @Post('webhook')
  @ApiOperation({ summary: 'Webhook de pagamento do Mercado Pago' })
  @ApiBody({ schema: { type: 'object', description: 'Notificação enviada pelo Mercado Pago', additionalProperties: true, example: { type: 'payment', data: { id: '123456789' } } } })
  @HttpCode(HttpStatus.OK) // Sempre retorna 200 rápido para o MercadoPago (0.1.5)
  async handleWebhook(@Body() body: any) {
    this.logger.log(`🔔 Webhook HTTP recebido: ${JSON.stringify(body)}`);

    // Verifica se a notificação é de fato sobre um pagamento válido
    if (body.type === 'payment' && body.data?.id) {
      const paymentId = String(body.data.id);

      try {
        // Deduplica apenas a MESMA notificação (mesmo body.id). Notificações
        // diferentes do mesmo pagamento (pending -> approved) precisam entrar.
        const notificationId = String(body.id || Date.now()).replace(
          /[^a-zA-Z0-9_-]/g,
          '',
        );
        await this.paymentsQueue.add(
          'process-payment-update',
          { paymentId },
          { jobId: `mp-${paymentId}-${notificationId}` },
        );

        this.logger.log(`🚀 Webhook do pagamento ${paymentId} enviado para a fila.`);
        return { enqueued: true };
      } catch (error: any) {
        this.logger.error(`❌ Erro ao enfileirar webhook do pagamento ${paymentId}: ${error.message}`);
      }
    }

    // Retorna sucesso padrão mesmo para tipos ignorados (ex: merchant_order) para não gerar retries do MP
    return { received: true };
  }

  // Buscar pagamento de um booking
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('booking/:bookingId')
  @ApiOperation({ summary: 'Buscar pagamento de um agendamento (somente leitura)' })
  @ApiParam({ name: 'bookingId', description: 'ID do agendamento' })
  findByBooking(@Param('bookingId') bookingId: string, @Req() req) {
    return this.paymentsService.findByBookingForUser(
      bookingId,
      req.user.userId,
      req.user.role,
    );
  }

  // Cria (ou reutiliza) a cobrança do agendamento de forma explícita
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('booking/:bookingId')
  @ApiOperation({ summary: 'Criar cobrança de um agendamento' })
  @ApiParam({ name: 'bookingId', description: 'ID do agendamento' })
  ensurePayment(@Param('bookingId') bookingId: string, @Req() req) {
    return this.paymentsService.ensurePaymentForUser(
      bookingId,
      req.user.userId,
      req.user.role,
    );
  }

  // Listar meus pagamentos
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('my')
  @ApiOperation({ summary: 'Listar pagamentos do usuário autenticado' })
  findMy(@Req() req) {
    return this.paymentsService.findByUser(req.user.userId, req.user.role);
  }

<<<<<<< HEAD
  // Gerar pagamento PIX direto via Mercado Pago
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('pix/:bookingId')
  @ApiOperation({ summary: 'Gerar pagamento PIX para um agendamento' })
  @ApiParam({ name: 'bookingId', description: 'ID do agendamento' })
  generatePix(@Param('bookingId') bookingId: string, @Req() req) {
    return this.paymentsService.generatePixPayment(
      bookingId,
      req.user.userId,
      req.user.role,
    );
  }
=======
>>>>>>> db5c5e72aca26033211bb04d5c59cd7bb70894b6

  // Simular pagamento (para testes)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('simulate/:bookingId')
  @ApiOperation({ summary: 'Simular pagamento de um agendamento (testes)' })
  @ApiParam({ name: 'bookingId', description: 'ID do agendamento' })
  simulatePayment(@Param('bookingId') bookingId: string, @Req() req) {
    return this.paymentsService.simulatePayment(
      bookingId,
      req.user.userId,
      req.user.role,
    );
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('withdraw')
  @ApiOperation({ summary: 'Solicitar saque do saldo disponível' })
  @ApiBody({ type: CreateWithdrawalDto })
  requestWithdrawal(
    @Req() req,
    @Body() dto: CreateWithdrawalDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.paymentsService.requestWithdrawal(
      req.user.userId,
      dto.amount,
      dto.idempotencyKey || idempotencyKey,
    );
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('withdraw/balance')
  @ApiOperation({ summary: 'Consultar saldo disponível para saque' })
  getWithdrawalBalance(@Req() req) {
    return this.paymentsService.getWithdrawalBalance(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('oauth/connect')
  @ApiOperation({ summary: 'Obter URL para conectar a conta Mercado Pago' })
  getMercadoPagoConnectUrl(@Req() req) {
    return { url: this.mercadoPagoOAuthService.getAuthorizationUrl(req.user.userId) };
  }

  @Get('oauth/callback')
  @ApiOperation({ summary: 'Processar callback OAuth do Mercado Pago' })
  @ApiQuery({ name: 'code', required: true, type: String })
  @ApiQuery({ name: 'state', required: true, type: String })
  async mercadoPagoCallback(@Req() req, @Res() response: Response) {
    try {
      const redirectUrl = await this.mercadoPagoOAuthService.handleCallback(
        req.query.code,
        req.query.state,
      );
      return response.redirect(redirectUrl);
    } catch (error: any) {
      this.logger.error(`Falha no callback OAuth Mercado Pago: ${error.message}`);
      return response.redirect(`${this.mercadoPagoOAuthService.getFrontendUrl()}/perfil?mercadopago=error`);
    }
  }
}