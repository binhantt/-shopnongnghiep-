import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { getEnv } from '../../../shared/env';

@Injectable()
export class TokenService {
  getAccessToken(payload: Record<string, unknown>, binding: string): string {
    const header = this.getPart({ alg: 'HS256', typ: 'JWT' });
    const body = this.getPart({
      ...payload,
      fgp: this.getTokenHash(binding),
      exp: this.getAccessExpireTime(),
    });
    const signature = this.getSignature(`${header}.${body}`);

    return `${header}.${body}.${signature}`;
  }

  getRefreshToken(): string {
    return randomBytes(64).toString('base64url');
  }

  getFingerprint(): string {
    return randomBytes(32).toString('base64url');
  }

  getTokenHash(token: string): string {
    return createHmac('sha256', this.getSecret()).update(token).digest('hex');
  }

  getRefreshExpiresAt(): Date {
    const ttl = Number(getEnv('REFRESH_TOKEN_TTL_SECONDS', '604800'));

    return new Date(Date.now() + ttl * 1000);
  }

  getPayload<T>(token: string, binding: string): T {
    const parts = token.split('.');

    if (parts.length !== 3) {
      throw new UnauthorizedException('Token không hợp lệ');
    }

    const [header, body, signature] = parts;
    const expected = this.getSignature(`${header}.${body}`);

    if (!this.isEqualSignature(signature, expected)) {
      throw new UnauthorizedException('Token không hợp lệ');
    }

    this.assertHeader(header);
    const payload = this.decodePart<TokenPayload>(body);

    this.assertNotExpired(payload);
    this.assertBinding(payload, binding);

    return payload as T;
  }

  private getPart(value: Record<string, unknown>): string {
    return Buffer.from(JSON.stringify(value)).toString('base64url');
  }

  private getSignature(data: string): string {
    return createHmac('sha256', this.getSecret())
      .update(data)
      .digest('base64url');
  }

  private decodePart<T>(value: string): T {
    try {
      return JSON.parse(Buffer.from(value, 'base64url').toString()) as T;
    } catch {
      throw new UnauthorizedException('Token không hợp lệ');
    }
  }

  private assertHeader(value: string): void {
    const header = this.decodePart<TokenHeader>(value);

    if (header.alg !== 'HS256' || header.typ !== 'JWT') {
      throw new UnauthorizedException('Token không hợp lệ');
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

  private getAccessExpireTime(): number {
    return (
      Math.floor(Date.now() / 1000) + Number(getEnv('JWT_TTL_SECONDS', '900'))
    );
  }

  private getSecret(): string {
    return getEnv('JWT_SECRET', 'change-me-in-env');
  }

  private assertNotExpired(payload: TokenPayload): void {
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Token da het han');
    }
  }

  private assertBinding(payload: TokenPayload, binding: string): void {
    if (payload.fgp !== this.getTokenHash(binding)) {
      throw new UnauthorizedException('Chữ ký token không khớp thiết bị');
    }
  }
}

interface TokenPayload {
  exp?: number;
  fgp?: string;
}

interface TokenHeader {
  alg?: string;
  typ?: string;
}
