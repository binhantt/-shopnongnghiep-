import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Logger,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { Abac } from '../identity/guards/abac.decorator';
import { AbacGuard } from '../identity/guards/abac.guard';
import { AuthCookieService } from '../identity/services/auth-cookie.service';
import type {
  AdminManualTopupDto,
  CreatePayTopupIntentDto,
  CreatePaymentGatewayCheckoutDto,
  CreateTopupDto,
  PaymentGatewayCheckoutDto,
  PayTopupIntentDto,
  PayQrConfigDto,
  ReconcileTopupDto,
  ReconcileTopupResultDto,
  RefreshPayTopupIntentDto,
  SePayWebhookDto,
} from './dto/pay.dto';
import type {
  AdminPayWalletEntity,
  PayWalletEntity,
} from './entities/pay-wallet.entity';
import { PayService } from './pay.service';
import { CreateTopupPipe } from './pipes/pay-body.pipe';
import { SePayWebhookAuthService } from './services/sepay-webhook-auth.service';

@Controller('pay')
export class PayController {
  private readonly logger = new Logger(PayController.name);

  constructor(
    private readonly cookies: AuthCookieService,
    private readonly pay: PayService,
    private readonly sePayAuth: SePayWebhookAuthService,
  ) {}

  @Get('qr-config')
  getQrConfig(): PayQrConfigDto {
    return this.pay.getQrConfig();
  }

  @Get('me')
  @UseGuards(AbacGuard)
  @Abac('read', 'pay')
  getMyWallet(@Req() request: Request): Promise<PayWalletEntity> {
    return this.pay.getWallet(this.cookies.getUserId(request));
  }

  @Get('admin/wallets')
  @UseGuards(AbacGuard)
  @Abac('read', 'pay')
  listAdminWallets(
    @Query('q') q?: string,
    @Query('limit') limit?: string,
  ): Promise<AdminPayWalletEntity[]> {
    return this.pay.listAdminWallets({
      limit: limit ? Number(limit) : undefined,
      q,
    });
  }

  @Post('admin/manual-topups')
  @UseGuards(AbacGuard)
  @Abac('update', 'pay')
  adminManualTopup(
    @Req() request: Request,
    @Body() body: AdminManualTopupDto,
  ): Promise<PayWalletEntity> {
    return this.pay.adminManualTopup(this.cookies.getUserId(request), body);
  }

  @Post('me/topup-intents')
  @UseGuards(AbacGuard)
  @Abac('update', 'pay')
  createTopupIntent(
    @Req() request: Request,
    @Body() body: CreatePayTopupIntentDto,
  ): Promise<PayTopupIntentDto> {
    return this.pay.createTopupIntent(this.cookies.getUserId(request), body);
  }

  @Post('me/topup-intents/refresh')
  @UseGuards(AbacGuard)
  @Abac('update', 'pay')
  refreshTopupIntent(
    @Req() request: Request,
    @Body() body: RefreshPayTopupIntentDto,
  ): Promise<PayTopupIntentDto> {
    return this.pay.refreshTopupIntent(this.cookies.getUserId(request), body);
  }

  @Post('gateway/checkout')
  @UseGuards(AbacGuard)
  @Abac('update', 'pay')
  createPaymentGatewayCheckout(
    @Req() request: Request,
    @Body() body: CreatePaymentGatewayCheckoutDto,
  ): Promise<PaymentGatewayCheckoutDto> {
    return this.pay.createPaymentGatewayCheckout(
      this.cookies.getUserId(request),
      body,
    );
  }

  @Post('me/topups')
  @UseGuards(AbacGuard)
  @Abac('update', 'pay')
  topupMyWallet(
    @Req() request: Request,
    @Body(CreateTopupPipe) body: CreateTopupDto,
  ): Promise<PayWalletEntity> {
    void request;
    void body;

    throw new BadRequestException('Nạp tiền chỉ được xác nhận qua SePay');
  }

  @Post('me/reconcile')
  @UseGuards(AbacGuard)
  @Abac('update', 'pay')
  reconcileMyWallet(
    @Req() request: Request,
    @Body() body: ReconcileTopupDto,
  ): Promise<ReconcileTopupResultDto & { wallet: PayWalletEntity }> {
    return this.pay.reconcileTopup(this.cookies.getUserId(request), body);
  }

  @Post('webhooks/sepay')
  async sePayWebhook(
    @Req() request: RawBodyRequest<Request>,
    @Body() body: SePayWebhookDto,
    @Headers('x-sepay-api-key') apiKey?: string,
    @Headers('authorization') authorization?: string,
    @Headers('x-secret-key') secretKey?: string,
    @Headers('x-sepay-signature') signature?: string,
    @Headers('x-sepay-timestamp') timestamp?: string,
  ): Promise<{ ok: true }> {
    this.sePayAuth.assertAuthorized({
      apiKey,
      authorization,
      rawBody: request.rawBody,
      secretKey,
      signature,
      timestamp,
    });
    await this.pay.handleSePayWebhook(body);

    return { ok: true };
  }
}
