import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import { LogLevel, shouldLog } from './log-level';

const SENSITIVE_HEADERS = ['authorization', 'cookie', 'x-secret-key', 'x-sepay-api-key'];
const SENSITIVE_BODY_KEYS = [
  'password',
  'currentPassword',
  'newPassword',
  'confirmPassword',
  'token',
  'payToken',
  'payRefreshToken',
  'secretKey',
  'signature',
];

/**
 * Interceptor logging cho Controller layer (Tầng 2).
 * Ghi lại: endpoint, method, duration, statusCode, request body (đã mask).
 *
 * Apply global hoặc per-module.
 */
@Injectable()
export class ControllerLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const startedAt = Date.now();
    const controller = context.getClass()?.name ?? 'unknown';
    const handler = context.getHandler()?.name ?? 'unknown';

    return next.handle().pipe(
      tap({
        next: () => {
          if (!shouldLog(LogLevel.INFO)) return;
          const durationMs = Date.now() - startedAt;

          this.logger.log(
            this.toJson(request, response.statusCode, durationMs, controller, handler),
          );
        },
        error: (error: unknown) => {
          if (!shouldLog(LogLevel.ERROR)) return;
          const durationMs = Date.now() - startedAt;
          const status =
            error && typeof error === 'object' && 'status' in error
              ? (error as { status: number }).status
              : 500;

          this.logger.error(
            this.toJson(request, status, durationMs, controller, handler, error),
          );
        },
      }),
    );
  }

  private toJson(
    request: Request,
    statusCode: number,
    durationMs: number,
    controller: string,
    handler: string,
    error?: unknown,
  ): string {
    const payload: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      method: request.method,
      path: request.originalUrl ?? request.url,
      statusCode,
      durationMs,
      controller: `${controller}.${handler}`,
    };

    if (Object.keys(request.query ?? {}).length > 0) {
      payload.query = request.query;
    }

    if (request.body && typeof request.body === 'object') {
      payload.body = this.maskSensitive(request.body as Record<string, unknown>);
    }

    payload.headers = this.maskHeaders(request.headers as Record<string, unknown>);

    if (error) {
      payload.error =
        error instanceof Error ? error.message : String(error);
      payload.stack =
        error instanceof Error ? error.stack : undefined;
    }

    return JSON.stringify(payload);
  }

  private maskSensitive(body: Record<string, unknown>): Record<string, unknown> {
    return Object.fromEntries(
      Object.entries(body).map(([key, value]) => [
        key,
        SENSITIVE_BODY_KEYS.includes(key) ? '***' : value,
      ]),
    );
  }

  private maskHeaders(
    headers: Record<string, unknown>,
  ): Record<string, unknown> {
    return Object.fromEntries(
      Object.entries(headers).map(([key, value]) => [
        key,
        SENSITIVE_HEADERS.includes(key.toLowerCase()) ? '***' : value,
      ]),
    );
  }
}
