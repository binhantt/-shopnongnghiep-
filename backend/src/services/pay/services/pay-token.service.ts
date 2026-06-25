import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { getEnv } from '../../../shared/env';

export interface PayTokenPayload {
  amount: number;
  exp: number;
  paymentCode: string;
  paymentContent: string;
  purpose: 'pay_topup' | 'pay_topup_refresh';
  sub: string;
}

@Injectable()
export class PayTokenService {
  private readonly logger = new Logger(PayTokenService.name);

  createTopupTokens(input: {
    amount: number;
    paymentCode: string;
    paymentContent: string;
    userId: string;
  }): { expiresAt: Date; payRefreshToken: string; payToken: string } {
    const expiresAt = new Date(Date.now() + this.getTtlSeconds() * 1000);
    const refreshExpiresAt = new Date(
      Date.now() + this.getRefreshTtlSeconds() * 1000,
    );

    return {
      expiresAt,
      payRefreshToken: this.sign({
        ...input,
        exp: Math.floor(refreshExpiresAt.getTime() / 1000),
        purpose: 'pay_topup_refresh',
        sub: input.userId,
      }),
      payToken: this.sign({
        ...input,
        exp: Math.floor(expiresAt.getTime() / 1000),
        purpose: 'pay_topup',
        sub: input.userId,
      }),
    };
  }

  verifyTopupToken(
    token: string | undefined,
    expected: {
      amount: number;
      paymentCode: string;
      paymentContent: string;
      userId: string;
    },
  ): void {
    if (!token) {
      throw new UnauthorizedException('Thieu pay token');
    }

    const payload = this.verify(token, 'pay_topup');

    if (
      payload.sub !== expected.userId ||
      payload.amount !== expected.amount ||
      payload.paymentCode !== expected.paymentCode ||
      payload.paymentContent !== expected.paymentContent
    ) {
      throw new UnauthorizedException('Pay token không khớp giao dịch');
    }
  }

  refreshTopupToken(
    payRefreshToken: string,
    userId: string,
  ): { expiresAt: Date; payToken: string; payload: PayTokenPayload } {
    const payload = this.verify(payRefreshToken, 'pay_topup_refresh');

    if (payload.sub !== userId) {
      throw new UnauthorizedException('Pay refresh token không khớp tài khoản');
    }

    const expiresAt = new Date(Date.now() + this.getTtlSeconds() * 1000);

    return {
      expiresAt,
      payload,
      payToken: this.sign({
        amount: payload.amount,
        exp: Math.floor(expiresAt.getTime() / 1000),
        paymentCode: payload.paymentCode,
        paymentContent: payload.paymentContent,
        purpose: 'pay_topup',
        sub: payload.sub,
      }),
    };
  }

  private sign(payload: PayTokenPayload): string {
    const header = this.encode({ alg: 'HS256', typ: 'JWT' });
    const body = this.encode(payload);
    const signature = this.getSignature(`${header}.${body}`);

    return `${header}.${body}.${signature}`;
  }

  private verify(
    token: string,
    purpose: PayTokenPayload['purpose'],
  ): PayTokenPayload {
    const parts = token.split('.');

    if (parts.length !== 3) {
      throw new UnauthorizedException('Pay token không hợp lệ');
    }

    const [header, body, signature] = parts;
    const expected = this.getSignature(`${header}.${body}`);

    if (!this.isEqualSignature(signature, expected)) {
      throw new UnauthorizedException('Pay token không hợp lệ');
    }

    this.assertHeader(header);
    const payload = this.decode<PayTokenPayload>(body);

    if (payload.purpose !== purpose) {
      throw new UnauthorizedException('Pay token sai muc dich');
    }

    if (payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Pay token da het han');
    }

    return payload;
  }

  private encode(value: object): string {
    return Buffer.from(JSON.stringify(value)).toString('base64url');
  }

  private getSignature(data: string): string {
    return createHmac('sha256', this.getSecret())
      .update(data)
      .digest('base64url');
  }

  private decode<T>(value: string): T {
    try {
      return JSON.parse(Buffer.from(value, 'base64url').toString()) as T;
    } catch {
      throw new UnauthorizedException('Pay token không hợp lệ');
    }
  }

  private assertHeader(value: string): void {
    const header = this.decode<PayTokenHeader>(value);

    if (header.alg !== 'HS256' || header.typ !== 'JWT') {
      throw new UnauthorizedException('Pay token không hợp lệ');
    }
  }

  private isEqualSignature(received: string, expected: string): boolean {
    const receivedBuffer = Buffer.from(received);
    const expectedBuffer = Buffer.from(expected);

    return (
      receivedBuffer.length === expectedBuffer.length &&
      timingSafeEqual(receivedBuffer, expectedBuffer)
    );
  }

  private getSecret(): string {
    const secret = getEnv('PAY_JWT_SECRET').trim() || getEnv('JWT_SECRET', '').trim();

    if (!secret) {
      if (getEnv('NODE_ENV') === 'production') {
        this.logger.fatal(
          '[PayToken] PAY_JWT_SECRET is not configured — token signing is insecure',
        );
      } else {
        this.logger.warn(
          '[PayToken] PAY_JWT_SECRET not set — using development fallback',
        );
      }
    }

    return secret || 'change-me-in-env';
  }

  private getTtlSeconds(): number {
    return Number(getEnv('PAY_TOKEN_TTL_SECONDS', '900'));
  }

  private getRefreshTtlSeconds(): number {
    return Number(getEnv('PAY_REFRESH_TOKEN_TTL_SECONDS', '3600'));
  }
}

interface PayTokenHeader {
  alg?: string;
  typ?: string;
}
