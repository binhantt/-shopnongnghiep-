import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { getEnv } from '../../../shared/env';

@Injectable()
export class SePayWebhookAuthService {
  private readonly logger = new Logger(SePayWebhookAuthService.name);

  assertAuthorized(input: {
    apiKey?: string;
    authorization?: string;
    rawBody?: Buffer;
    secretKey?: string;
    signature?: string;
    timestamp?: string;
  }): void {
    if (this.isPaymentGatewaySecretValid(input.secretKey)) {
      return;
    }

    if (this.isApiKeyValid(input)) {
      return;
    }

    const webhookSecret = getEnv('SEPAY_WEBHOOK_SECRET').trim();

    if (webhookSecret && input.signature && input.timestamp) {
      if (!this.isSignatureValid(input, webhookSecret)) {
        this.logger.error(
          '[SePayWebhookAuth] Invalid webhook signature received — possible spoofing attempt',
        );
        throw new UnauthorizedException('Chữ ký webhook SePay không hợp lệ');
      }
      return;
    }

    if (getEnv('NODE_ENV') !== 'production') {
      this.logger.warn(
        '[SePayWebhookAuth] No webhook auth configured — skipping in development',
      );
      return;
    }

    this.logger.fatal(
      `[SePayWebhookAuth] No valid auth method configured — webhookSecret=${!!webhookSecret}, apiKey=${!!getEnv('SEPAY_WEBHOOK_API_KEY')}, paymentGatewaySecret=${!!getEnv('SEPAY_PAYMENT_GATEWAY_SECRET')}`,
    );

    if (webhookSecret) {
      throw new UnauthorizedException('Thieu chu ky webhook SePay');
    }

    throw new UnauthorizedException('Chua cau hinh khoa webhook SePay');
  }

  private isApiKeyValid(input: {
    apiKey?: string;
    authorization?: string;
  }): boolean {
    const configuredKey = getEnv('SEPAY_WEBHOOK_API_KEY').trim();

    if (!configuredKey) {
      return false;
    }

    const bearerToken = input.authorization?.replace(/^Bearer\s+/i, '');

    return input.apiKey === configuredKey || bearerToken === configuredKey;
  }

  private isPaymentGatewaySecretValid(secretKey?: string): boolean {
    const configuredSecret =
      getEnv('SEPAY_PAYMENT_GATEWAY_SECRET').trim() ||
      getEnv('SEPAY_WEBHOOK_SECRET').trim();

    if (!configuredSecret || !secretKey) {
      return false;
    }

    return this.isEqualSignature(secretKey, configuredSecret);
  }

  private isSignatureValid(
    input: {
      rawBody?: Buffer;
      signature?: string;
      timestamp?: string;
    },
    secret: string,
  ): boolean {
    if (!input.rawBody || !input.signature || !input.timestamp) {
      return false;
    }

    const expected = `sha256=${createHmac('sha256', secret)
      .update(`${input.timestamp}.${input.rawBody.toString('utf8')}`)
      .digest('hex')}`;

    return this.isEqualSignature(input.signature, expected);
  }

  private isEqualSignature(received: string, expected: string): boolean {
    const receivedBuffer = Buffer.from(received);
    const expectedBuffer = Buffer.from(expected);

    return (
      receivedBuffer.length === expectedBuffer.length &&
      timingSafeEqual(receivedBuffer, expectedBuffer)
    );
  }
}
