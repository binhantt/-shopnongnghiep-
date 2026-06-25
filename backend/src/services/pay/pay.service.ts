import { BadRequestException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { createHmac } from 'crypto';
import { getEnv } from '../../shared/env';
import type {
  AdminManualTopupDto,
  CreateTopupDto,
  CreatePayTopupIntentDto,
  CreatePaymentGatewayCheckoutDto,
  PaymentGatewayCheckoutDto,
  PayQrConfigDto,
  PayTopupIntentDto,
  ReconcileTopupDto,
  ReconcileTopupResultDto,
  RefreshPayTopupIntentDto,
  SePayWebhookDto,
} from './dto/pay.dto';
import type {
  AdminPayWalletEntity,
  PayWalletEntity,
} from './entities/pay-wallet.entity';
import { ORDER_REPOSITORY } from '../orders/repositories/order-repository.port';
import type { OrderRepositoryPort } from '../orders/repositories/order-repository.port';
import { PayGatewayService } from './pay-gateway.service';
import { PayCircuitBreaker } from './circuit-breakers/pay.breaker';
import { PAY_REPOSITORY } from './repositories/pay-repository.port';
import type { PayRepositoryPort } from './repositories/pay-repository.port';
import { PayTokenService } from './services/pay-token.service';
import { HttpClient, HttpRequestError } from '../../shared/http/http-client';
import { PayNotificationSaga } from '../sagas/handlers/pay-notification.saga';

@Injectable()
export class PayService {
  private readonly logger = new Logger(PayService.name);

  constructor(
    @Inject(PAY_REPOSITORY)
    private readonly repo: PayRepositoryPort,
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepo: OrderRepositoryPort,
    private readonly breaker: PayCircuitBreaker,
    private readonly gateway: PayGatewayService,
    private readonly http: HttpClient,
    private readonly payNotificationSaga: PayNotificationSaga,
    private readonly payToken: PayTokenService,
  ) {}

  getWallet(userId: string): Promise<PayWalletEntity> {
    return this.repo.getWallet(userId);
  }

  listAdminWallets(input?: {
    limit?: number;
    q?: string;
  }): Promise<AdminPayWalletEntity[]> {
    return this.repo.listAdminWallets(input);
  }

  async adminManualTopup(
    adminUserId: string,
    input: AdminManualTopupDto,
  ): Promise<PayWalletEntity> {
    const amount = this.getAmount(input.amount);
    const userId = input.userId?.trim();

    if (!userId) {
      this.logger.warn(
        JSON.stringify({
          event: 'pay.topup.manual.invalid',
          reason: 'missing_user_id',
          adminUserId,
        }),
      );
      throw new BadRequestException('Thiếu người dùng cần cộng tiền');
    }

    if (amount <= 0) {
      this.logger.warn(
        JSON.stringify({
          event: 'pay.topup.manual.invalid',
          reason: 'invalid_amount',
          adminUserId,
          userId,
          amount,
        }),
      );
      throw new BadRequestException('Số tiền cộng ví không hợp lệ');
    }

    const wallet = await this.repo.adminManualTopup({
      adminUserId,
      amount,
      description:
        input.description?.trim() ||
        `Admin cộng tiền thủ công ${new Date().toISOString()}`,
      userId,
    });

    this.logger.log(
      JSON.stringify({
        event: 'pay.topup.manual.success',
        userId,
        amount,
        adminUserId,
        walletId: wallet.id,
      }),
    );

    return wallet;
  }

  getQrConfig(): PayQrConfigDto {
    return {
      accountName: getEnv('PAY_ACCOUNT_NAME', 'Do Binh An').trim(),
      accountNo:
        getEnv('PAY_ACCOUNT_NO').trim() ||
        getEnv('SEPAY_SUB_ACCOUNT').trim() ||
        getEnv('SEPAY_ACCOUNT_NUMBER').trim(),
      bankId: getEnv('PAY_BANK_ID', 'OCB').trim(),
      qrUrlTemplate: getEnv('PAY_QR_URL').trim() || undefined,
    };
  }

  async createTopupIntent(
    userId: string,
    input: CreatePayTopupIntentDto,
  ): Promise<PayTopupIntentDto> {
    const wallet = await this.repo.getWallet(userId);
    const amount = this.getAmount(input.amount);
    const paymentContent = input.paymentContent.trim();

    if (amount <= 0) {
      this.logger.warn(
        JSON.stringify({
          event: 'pay.topup.intent.invalid',
          reason: 'invalid_amount',
          userId,
          amount,
        }),
      );
      throw new BadRequestException('Số tiền nạp không hợp lệ');
    }

    if (this.getPaymentCodeFromContent(paymentContent) !== wallet.paymentCode) {
      this.logger.warn(
        JSON.stringify({
          event: 'pay.topup.intent.invalid',
          reason: 'payment_code_mismatch',
          userId,
          walletId: wallet.id,
        }),
      );
      throw new BadRequestException('Nội dung chuyển khoản không khớp ví');
    }

    const tokens = this.payToken.createTopupTokens({
      amount,
      paymentCode: wallet.paymentCode,
      paymentContent,
      userId,
    });

    this.logger.log(
      JSON.stringify({
        event: 'pay.topup.intent.created',
        userId,
        amount,
        paymentCode: wallet.paymentCode,
        expiresAt: tokens.expiresAt.toISOString(),
      }),
    );

    return {
      ...this.getQrConfig(),
      amount,
      expiresAt: tokens.expiresAt.toISOString(),
      payRefreshToken: tokens.payRefreshToken,
      payToken: tokens.payToken,
      paymentContent,
    };
  }

  async refreshTopupIntent(
    userId: string,
    input: RefreshPayTopupIntentDto,
  ): Promise<PayTopupIntentDto> {
    const refreshed = this.payToken.refreshTopupToken(
      input.payRefreshToken,
      userId,
    );

    return {
      ...this.getQrConfig(),
      amount: refreshed.payload.amount,
      expiresAt: refreshed.expiresAt.toISOString(),
      payRefreshToken: input.payRefreshToken,
      payToken: refreshed.payToken,
      paymentContent: refreshed.payload.paymentContent,
    };
  }

  async createPaymentGatewayCheckout(
    userId: string,
    input: CreatePaymentGatewayCheckoutDto,
  ): Promise<PaymentGatewayCheckoutDto> {
    const order = await this.orderRepo.getOrderByCode(input.orderCode, []);

    if (!order || order.userId !== userId) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }

    const merchant = getEnv('SEPAY_MERCHANT_ID').trim();
    const secretKey = getEnv('SEPAY_PAYMENT_GATEWAY_SECRET').trim() || getEnv('SEPAY_WEBHOOK_SECRET').trim();

    if (!merchant || !secretKey) {
      this.logger.fatal(
        `[PayService] SePay Payment Gateway not configured — merchant=${!!merchant}, secretKey=${!!secretKey}`,
      );
      throw new BadRequestException('Chưa cấu hình SePay Payment Gateway');
    }

    const returnUrl = input.returnUrl || this.getDefaultPaymentReturnUrl();
    const fields: Record<string, string> = {
      order_amount: String(Math.round(Number(order.totalAmount))),
      merchant,
      currency: 'VND',
      operation: 'PURCHASE',
      order_description: `Thanh toán đơn hàng ${order.orderCode}`,
      order_invoice_number: order.orderCode,
      customer_id: order.userId ?? order.customerEmail ?? order.customerPhone,
      success_url: returnUrl,
      error_url: returnUrl,
      cancel_url: returnUrl,
    };

    if (input.paymentMethod) {
      fields.payment_method = input.paymentMethod;
    }

    fields.signature = this.signPaymentGatewayFields(fields, secretKey);

    return {
      action: getEnv(
        'SEPAY_PAYMENT_GATEWAY_CHECKOUT_URL',
        'https://pgapi.sepay.vn/v1/checkout/init',
      ).trim(),
      fields,
    };
  }

  topup(userId: string, input: CreateTopupDto): Promise<PayWalletEntity> {
    if (input.provider && input.provider !== 'auto') {
      return this.repo.topup(userId, {
        ...input,
        description: input.description ?? 'Nạp tiền QR',
      });
    }

    const authorization = this.gateway.authorizeAutoTopup(userId, input.amount);
    return this.repo.topup(userId, {
      ...input,
      description:
        input.description ?? `Nạp tiền tự động ${authorization.reference}`,
      provider: input.provider ?? authorization.provider,
    });
  }

  async handleSePayWebhook(
    input: SePayWebhookDto,
  ): Promise<PayWalletEntity | null> {
    try {
      await this.repo.recordWebhookEvent({
        payload: input,
        reference: this.getWebhookReference(input),
        source: this.getWebhookSource(input),
        status: 'received',
      });
    } catch (error) {
      this.logger.error(
        `[PayService] Failed to record SePay webhook event: ${error instanceof Error ? error.message : error}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    const gatewayResult = await this.handlePaymentGatewayIpn(input);

    if (gatewayResult) {
      return null;
    }

    const normalized = this.normalizeSePayWebhook(input);
    const amount = this.getAmount(normalized.transferAmount ?? 0);
    const content = normalized.content ?? '';

    if (normalized.transferType !== 'in' || amount <= 0) {
      this.logger.warn(
        JSON.stringify({
          event: 'pay.webhook.ignored',
          transferType: normalized.transferType,
          amount,
          reference: normalized.referenceCode ?? normalized.id,
        }),
      );
      return null;
    }

    const orderCode = this.getOrderCodeFromContent(content);

    if (orderCode) {
      this.logger.log(
        JSON.stringify({
          event: 'pay.webhook.order_payment',
          orderCode,
          amount,
          reference: normalized.referenceCode ?? normalized.id,
        }),
      );
      const order = await this.orderRepo.markPaidByOrderCode(
        orderCode,
        amount,
        `SePay ${normalized.referenceCode ?? normalized.id ?? ''}`.trim(),
      );

      if (order) {
        this.payNotificationSaga.handleOrderPaymentSuccess({
          amount,
          order,
          reference: normalized.referenceCode ?? String(normalized.id ?? ''),
        });
      }

      return null;
    }

    const wallet = await this.repo.handleSePayWebhook(normalized);

    if (wallet) {
      this.payNotificationSaga.handleWalletTopupSuccess({
        amount,
        reference: normalized.referenceCode ?? String(normalized.id ?? ''),
        wallet,
      });
    }

    return wallet;
  }

  private async handlePaymentGatewayIpn(
    input: SePayWebhookDto,
  ): Promise<boolean> {
    const notificationType = input.notification_type?.toUpperCase();
    const transactionStatus = input.transaction?.transaction_status?.toUpperCase();
    const orderStatus = input.order?.order_status?.toUpperCase();
    const orderCode = input.order?.order_invoice_number;

    if (!orderCode || notificationType !== 'ORDER_PAID') {
      return false;
    }

    if (
      transactionStatus &&
      !['APPROVED', 'CAPTURED', 'SUCCESS'].includes(transactionStatus)
    ) {
      this.logger.warn(
        `[PayService] Payment Gateway IPN ignored — unexpected transaction status: ${transactionStatus} for order ${orderCode}`,
      );
      return true;
    }

    if (orderStatus && !['CAPTURED', 'PAID', 'APPROVED'].includes(orderStatus)) {
      this.logger.warn(
        `[PayService] Payment Gateway IPN ignored — unexpected order status: ${orderStatus} for order ${orderCode}`,
      );
      return true;
    }

    const amount = this.getAmount(
      input.transaction?.transaction_amount ??
        input.order?.order_amount ??
        input.transferAmount ??
        0,
    );

    if (amount <= 0) {
      this.logger.error(
        `[PayService] Payment Gateway IPN — invalid amount (${amount}) for order ${orderCode}`,
      );
      return true;
    }

    const order = await this.orderRepo.markPaidByOrderCode(
      orderCode,
      amount,
      `SePay Gateway ${input.transaction?.transaction_id ?? input.order?.order_id ?? ''}`.trim(),
    );

    if (order) {
      this.payNotificationSaga.handleOrderPaymentSuccess({
        amount,
        order,
        reference: input.transaction?.transaction_id ?? input.order?.order_id,
      });
    } else {
      this.logger.error(
        `[PayService] Payment Gateway IPN — order ${orderCode} not found or already paid`,
      );
    }

    return true;
  }

  async reconcileTopup(
    userId: string,
    input: ReconcileTopupDto,
  ): Promise<ReconcileTopupResultDto & { wallet: PayWalletEntity }> {
    const wallet = await this.repo.getWallet(userId);
    const paymentCode = this.getPaymentCodeFromContent(input.paymentContent);

    if (!paymentCode || paymentCode !== wallet.paymentCode) {
      return {
        matched: false,
        message: 'Nội dung chuyển khoản không khớp với ví đang đăng nhập',
        wallet,
      };
    }

    const amount = this.getAmount(input.amount);

    if (amount <= 0) {
      return {
        matched: false,
        message: 'Số tiền nạp không hợp lệ',
        wallet,
      };
    }

    this.payToken.verifyTopupToken(input.payToken, {
      amount,
      paymentCode,
      paymentContent: input.paymentContent,
      userId,
    });

    if (!this.getSePayApiToken()) {
      this.logger.fatal(
        '[PayService] SEPAY_API_TOKEN is not configured — reconciliation is unavailable',
      );
      return {
        matched: false,
        message: 'Chưa cấu hình SEPAY_API_TOKEN để tự kiểm tra SePay',
        wallet,
      };
    }

    let transaction: SePayWebhookDto | null = null;

    try {
      transaction = await this.findSePayTransaction({
        amount,
        paymentCode,
        paymentContent: input.paymentContent,
      });
    } catch (error) {
      this.logger.error(
        `[PayService] Failed to reconcile topup — SePay API error: ${error instanceof Error ? error.message : error}`,
        error instanceof Error ? error.stack : undefined,
      );

      if (this.isSePayAuthError(error)) {
        this.logger.fatal(
          '[PayService] SePay API authentication failed (401/403) — reconciliation permanently unavailable',
        );
        return {
          matched: false,
          message: '\u0110ang \u0111\u1ee3i ng\u00e2n h\u00e0ng x\u00e1c nh\u1eadn giao d\u1ecbch',
          wallet,
        };
      }

      return {
        matched: false,
        message: '\u0110ang \u0111\u1ee3i ng\u00e2n h\u00e0ng x\u00e1c nh\u1eadn giao d\u1ecbch',
        wallet,
      };
    }

    if (!transaction) {
      return {
        matched: false,
        message: '\u0110ang \u0111\u1ee3i ng\u00e2n h\u00e0ng x\u00e1c nh\u1eadn giao d\u1ecbch',
        wallet,
      };
    }

    const updatedWallet = await this.handleSePayWebhook(transaction);

    return {
      matched: Boolean(updatedWallet),
      message: updatedWallet
        ? 'N\u1ea1p ti\u1ec1n th\u00e0nh c\u00f4ng'
        : 'Giao dịch SePay đã tồn tại hoặc không khớp ví',
      wallet: updatedWallet ?? (await this.repo.getWallet(userId)),
    };
  }

  private getOrderCodeFromContent(content: string): string | null {
    const match = content.toUpperCase().match(/\bORD-\d+-[A-F0-9]{8}\b/);

    return match?.[0] ?? null;
  }

  private getWebhookReference(input: SePayWebhookDto): string | undefined {
    return (
      input.order?.order_invoice_number ??
      input.transaction?.transaction_id ??
      input.referenceCode ??
      input.reference_code ??
      input.reference_number ??
      (input.id ? String(input.id) : undefined)
    );
  }

  private getWebhookSource(input: SePayWebhookDto): string {
    if (input.notification_type || input.order || input.transaction) {
      return 'sepay_payment_gateway';
    }

    return 'sepay_bank_webhook';
  }

  private getPaymentCodeFromContent(content: string): string | null {
    const match = content.toUpperCase().match(/\bPAY[A-F0-9]{12}\b/);

    return match?.[0] ?? null;
  }

  private getAmount(value: number | string): number {
    if (!value) {
      return 0;
    }

    if (typeof value === 'number') {
      return value;
    }

    return Number(value.replaceAll(',', '').trim());
  }

  private getDefaultPaymentReturnUrl(): string {
    const frontendUrl =
      getEnv('PUBLIC_APP_URL').trim() ||
      getEnv('FRONTEND_URLS')
        .split(',')
        .map((url) => url.trim())
        .find(Boolean) ||
      'http://localhost:3001';

    return `${frontendUrl.replace(/\/$/, '')}/profile#orders`;
  }

  private signPaymentGatewayFields(
    fields: Record<string, string>,
    secretKey: string,
  ): string {
    const signedFields = [
      'order_amount',
      'merchant',
      'currency',
      'operation',
      'order_description',
      'order_invoice_number',
      'customer_id',
      'payment_method',
      'success_url',
      'error_url',
      'cancel_url',
    ];
    const signedString = signedFields
      .filter((field) => fields[field] !== undefined)
      .map((field) => `${field}=${fields[field]}`)
      .join(',');

    return createHmac('sha256', secretKey)
      .update(signedString)
      .digest('base64');
  }

  private normalizeSePayWebhook(input: SePayWebhookDto): SePayWebhookDto {
    const amountIn = this.getAmount(input.amount_in ?? 0);
    const amountOut = this.getAmount(input.amount_out ?? 0);
    const transferAmount = this.getAmount(
      input.transferAmount ?? input.transfer_amount ?? input.amount_in ?? 0,
    );
    const transferType =
      input.transferType?.toLowerCase() ??
      input.transfer_type?.toLowerCase() ??
      (amountIn > 0 ? 'in' : amountOut > 0 ? 'out' : '');
    const content = [
      input.code,
      input.content,
      input.transaction_content,
      input.description,
    ]
      .filter(Boolean)
      .join(' ');

    return {
      ...input,
      content,
      gateway: input.gateway ?? input.bank_brand_name ?? 'sepay',
      referenceCode:
        input.referenceCode ?? input.reference_code ?? input.reference_number,
      transferAmount: transferAmount || amountIn,
      transferType,
    };
  }

  private async findSePayTransaction(input: {
    amount: number;
    paymentCode: string;
    paymentContent: string;
  }): Promise<SePayWebhookDto | null> {
    const token = this.getSePayApiToken();

    if (!token) {
      return null;
    }

    const params = new URLSearchParams({
      amount_in: String(input.amount),
      limit: '50',
    });
    const accountNumber = getEnv('SEPAY_ACCOUNT_NUMBER').trim();

    if (accountNumber) {
      params.set('account_number', accountNumber);
    }

    const data = await this.breaker.executeSePay(() =>
      this.http.getJson<SePayTransactionsResponse>(
        `https://my.sepay.vn/userapi/transactions/list?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'X-API-KEY': token,
            'Content-Type': 'application/json',
          },
          retry: {
            baseDelayMs: 300,
            jitterRatio: 0.4,
            maxAttempts: 4,
            maxDelayMs: 3_000,
          },
        },
      ),
    );
    const transactions = this.getSePayTransactions(data);

    if (transactions.length === 0) {
      this.logger.warn(
        `[PayService] SePay API returned empty transactions list for amount ${input.amount}`,
      );
    }
    const matched = transactions.find((transaction) =>
      this.isMatchingSePayTransaction(transaction, input),
    );

    if (!matched) {
      return null;
    }

    return {
      id:
        matched.id ??
        matched.reference_number ??
        `${input.paymentCode}:${input.amount}`,
      gateway: matched.gateway ?? matched.bank_brand_name ?? 'sepay',
      bank_brand_name: matched.bank_brand_name,
      transactionDate: matched.transaction_date,
      transaction_date: matched.transaction_date,
      accountNumber: matched.account_number,
      account_number: matched.account_number,
      subAccount: matched.sub_account,
      sub_account: matched.sub_account,
      code: matched.code ?? null,
      content: matched.transaction_content ?? input.paymentContent,
      transaction_content: matched.transaction_content,
      transferType: 'in',
      transfer_type: 'in',
      transferAmount: matched.amount_in ?? input.amount,
      amount_in: matched.amount_in ?? input.amount,
      amount_out: matched.amount_out ?? 0,
      accumulated: matched.accumulated,
      referenceCode: matched.reference_number,
      reference_number: matched.reference_number,
    };
  }

  private isMatchingSePayTransaction(
    transaction: SePayTransaction,
    input: { amount: number; paymentCode: string; paymentContent: string },
  ): boolean {
    const amountIn = this.getAmount(transaction.amount_in ?? 0);

    if (amountIn !== input.amount) {
      return false;
    }

    const accountNumber = getEnv('SEPAY_ACCOUNT_NUMBER').trim();

    if (
      accountNumber &&
      String(transaction.account_number ?? '') !== accountNumber
    ) {
      return false;
    }

    const subAccount = getEnv('SEPAY_SUB_ACCOUNT').trim();

    if (subAccount && String(transaction.sub_account ?? '') !== subAccount) {
      return false;
    }

    const haystack = [
      transaction.code,
      transaction.transaction_content,
      transaction.description,
      transaction.reference_number,
    ]
      .filter(Boolean)
      .join(' ')
      .toUpperCase();

    return (
      haystack.includes(input.paymentCode) ||
      haystack.includes(input.paymentContent.toUpperCase())
    );
  }

  private getSePayTransactions(
    data: SePayTransactionsResponse,
  ): SePayTransaction[] {
    if (Array.isArray(data.transactions)) {
      return data.transactions;
    }

    if (Array.isArray(data.data)) {
      return data.data;
    }

    if (Array.isArray(data.data?.transactions)) {
      return data.data.transactions;
    }

    return [];
  }

  private getSePayApiToken(): string {
    return getEnv('SEPAY_API_TOKEN').trim();
  }

  private isSePayAuthError(error: unknown): boolean {
    return (
      error instanceof HttpRequestError &&
      (error.status === 401 || error.status === 403)
    );
  }
}

interface SePayTransactionsResponse {
  transactions?: SePayTransaction[];
  data?: SePayTransaction[] | { transactions?: SePayTransaction[] };
}

interface SePayTransaction {
  id?: number | string;
  gateway?: string;
  bank_brand_name?: string;
  transaction_date?: string;
  account_number?: string;
  sub_account?: string;
  code?: string | null;
  transaction_content?: string;
  description?: string;
  amount_in?: number | string;
  amount_out?: number | string;
  accumulated?: number | string;
  reference_number?: string;
}
