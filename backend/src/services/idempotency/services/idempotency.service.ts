import {
  ConflictException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { createHash } from 'crypto';
import type { Request } from 'express';
import { IdempotencyRepository } from '../repositories/idempotency.repository';
import type { IdempotencyRecord } from '../repositories/idempotency.repository';

export interface IdempotencyStartResult {
  key: string;
  replay: boolean;
  record?: IdempotencyRecord;
}

const DEFAULT_TTL_SECONDS = 24 * 60 * 60;

@Injectable()
export class IdempotencyService {
  constructor(private readonly repo: IdempotencyRepository) {}

  getKey(request: Request): string | null {
    const value = request.headers['idempotency-key'];

    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }

    if (Array.isArray(value) && value[0]?.trim()) {
      return value[0].trim();
    }

    return null;
  }

  async start(request: Request): Promise<IdempotencyStartResult> {
    const key = this.getKey(request);

    if (!key || !this.isMutation(request)) {
      return { key: '', replay: false };
    }

    this.assertKey(key);
    const requestHash = this.getRequestHash(request);
    const result = await this.repo.claim({
      key,
      requestHash,
      ttlSeconds: DEFAULT_TTL_SECONDS,
    });

    if (result.claimed) {
      return { key, replay: false, record: result.record };
    }

    if (!result.record) {
      return this.start(request);
    }

    if (result.record.requestHash !== requestHash) {
      throw new UnprocessableEntityException(
        'Idempotency-Key đã được dùng cho request khác',
      );
    }

    if (result.record.status === 'completed') {
      return { key, replay: true, record: result.record };
    }

    throw new ConflictException('Request cùng Idempotency-Key đang xử lý');
  }

  async complete(input: {
    key: string;
    responseBody: unknown;
    responseStatus: number;
  }): Promise<void> {
    if (!input.key) {
      return;
    }

    await this.repo.complete(input);
  }

  async releasePending(key: string): Promise<void> {
    if (!key) {
      return;
    }

    await this.repo.releasePending(key);
  }

  private isMutation(request: Request): boolean {
    return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
  }

  private assertKey(key: string): void {
    if (key.length > 120 || !/^[a-zA-Z0-9._:-]+$/.test(key)) {
      throw new UnprocessableEntityException('Idempotency-Key không hợp lệ');
    }
  }

  private getRequestHash(request: Request): string {
    return createHash('sha256')
      .update(
        JSON.stringify({
          body: this.normalize(request.body),
          method: request.method,
          path: request.originalUrl || request.url,
        }),
      )
      .digest('hex');
  }

  private normalize(value: unknown): unknown {
    if (Array.isArray(value)) {
      return value.map((item) => this.normalize(item));
    }

    if (value && typeof value === 'object') {
      return Object.keys(value)
        .sort()
        .reduce<Record<string, unknown>>((acc, key) => {
          acc[key] = this.normalize((value as Record<string, unknown>)[key]);
          return acc;
        }, {});
    }

    return value;
  }
}
