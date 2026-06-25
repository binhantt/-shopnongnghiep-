import { Injectable, Logger } from '@nestjs/common';
import type { OrderEntity } from '../../orders/entities/order.entity';
import type { PayWalletEntity } from '../../pay/entities/pay-wallet.entity';
import { NotificationStreamService } from '../../notifications/services/notification-stream.service';

const LARGE_AMOUNT_THRESHOLD = 100_000_000; // 100M VND
const HIGH_BALANCE_THRESHOLD = 500_000_000; // 500M VND

@Injectable()
export class PayNotificationSaga {
  private readonly logger = new Logger(PayNotificationSaga.name);

  constructor(private readonly notifications: NotificationStreamService) {}

  handleWalletTopupSuccess(input: {
    amount: number;
    reference?: string;
    wallet: PayWalletEntity;
  }): void {
    this.logger.log(
      JSON.stringify({
        event: 'saga.publish',
        type: 'pay.topup_success',
        amount: input.amount,
        paymentCode: input.wallet.paymentCode,
        reference: input.reference ?? null,
        userId: input.wallet.userId,
      }),
    );
    this.warnLargeTopup(input);
    this.warnMissingReference(input.reference, 'topup');

    void this.notifications
      .publish({
        data: {
          amount: input.amount,
          balance: input.wallet.balance,
          paymentCode: input.wallet.paymentCode,
          reference: input.reference,
          walletId: input.wallet.id,
        },
        message: `Đã chuyển tiền thành công ${this.formatMoney(input.amount)} vào ví Pay.`,
        title: 'Chuyển tiền thành công',
        type: 'pay.topup_success',
        userId: input.wallet.userId,
      })
      .catch((error: unknown) => {
        this.logger.error(
          `[PayNotification] Failed to publish topup notification: ${error instanceof Error ? error.message : error}`,
          error instanceof Error ? error.stack : undefined,
        );
      });
  }

  handleOrderPaymentSuccess(input: {
    amount: number;
    order: OrderEntity;
    reference?: string;
  }): void {
    this.logger.log(
      JSON.stringify({
        event: 'saga.publish',
        type: 'pay.order_payment_success',
        amount: input.amount,
        orderCode: input.order.orderCode,
        orderId: input.order.id,
        reference: input.reference ?? null,
      }),
    );
    this.warnLargePayment(input);
    this.warnMissingReference(input.reference, 'payment');

    if (!input.order.userId) {
      this.logger.warn(
        `[PayNotification] Order ${input.order.orderCode} payment success but userId is null — notification skipped`,
      );
      return;
    }

    void this.notifications
      .publish({
        data: {
          amount: input.amount,
          orderCode: input.order.orderCode,
          orderId: input.order.id,
          paymentMethod: input.order.paymentMethod,
          reference: input.reference,
          status: input.order.status,
        },
        message: `Đã chuyển tiền thành công cho đơn ${input.order.orderCode}.`,
        title: 'Thanh toán thành công',
        type: 'pay.order_payment_success',
        userId: input.order.userId,
      })
      .catch((error: unknown) => {
        this.logger.error(
          `[PayNotification] Failed to publish payment notification: ${error instanceof Error ? error.message : error}`,
          error instanceof Error ? error.stack : undefined,
        );
      });
  }

  private warnLargeTopup(input: {
    amount: number;
    wallet: PayWalletEntity;
  }): void {
    const balance = Number(input.wallet.balance);

    if (input.amount >= LARGE_AMOUNT_THRESHOLD) {
      this.logger.warn(
        `[PayNotification] Large topup detected: ${this.formatMoney(input.amount)} on wallet ${input.wallet.paymentCode} — current balance: ${this.formatMoney(balance)}`,
      );
    }

    if (balance >= HIGH_BALANCE_THRESHOLD) {
      this.logger.warn(
        `[PayNotification] Wallet ${input.wallet.paymentCode} balance exceeds threshold: ${this.formatMoney(balance)}`,
      );
    }
  }

  private warnLargePayment(input: {
    amount: number;
    order: OrderEntity;
  }): void {
    if (input.amount >= LARGE_AMOUNT_THRESHOLD) {
      this.logger.warn(
        `[PayNotification] Large payment detected: ${this.formatMoney(input.amount)} for order ${input.order.orderCode}`,
      );
    }
  }

  private warnMissingReference(
    reference: string | undefined,
    context: string,
  ): void {
    if (!reference) {
      this.logger.warn(
        `[PayNotification] ${context} completed without reference — reconciliation may be affected`,
      );
    }
  }

  private formatMoney(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      currency: 'VND',
      maximumFractionDigits: 0,
      style: 'currency',
    }).format(amount);
  }
}
