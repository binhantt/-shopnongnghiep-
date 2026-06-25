import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { getEnv } from '../../shared/env';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, Bucket>();

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const key = this.getKey(request);
    const bucket = this.getBucket(key);

    this.setHit(key, bucket);

    return true;
  }

  private getBucket(key: string): Bucket {
    const now = Date.now();
    const bucket = this.buckets.get(key);

    return bucket && bucket.resetAt > now ? bucket : this.getNewBucket(now);
  }

  private setHit(key: string, bucket: Bucket): void {
    if (bucket.count >= this.getMax()) {
      throw new HttpException(
        'Qua nhieu request, thu lai sau',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.buckets.set(key, { ...bucket, count: bucket.count + 1 });
  }

  private getNewBucket(now: number): Bucket {
    return { count: 0, resetAt: now + this.getWindowMs() };
  }

  private getKey(request: Request): string {
    return `${this.getIp(request)}:${request.method}:${request.path}`;
  }

  private getIp(request: Request): string {
    return request.ip || request.socket.remoteAddress || 'unknown';
  }

  private getMax(): number {
    return Number(getEnv('RATE_LIMIT_MAX', '120'));
  }

  private getWindowMs(): number {
    return Number(getEnv('RATE_LIMIT_WINDOW_SECONDS', '60')) * 1000;
  }
}

interface Bucket {
  count: number;
  resetAt: number;
}
