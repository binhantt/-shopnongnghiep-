import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { LogLevel, shouldLog } from '../../shared/logging/log-level';
import { MetricsService } from './metrics';
import { TimingService } from './timing';
import { TracingService } from './tracing';

@Injectable()
export class LoggerService {
  private readonly logger = new Logger('Observability');

  constructor(private readonly tracing: TracingService) {}

  debug(event: string, data: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.DEBUG)) return;
    this.logger.debug(this.getMessage(event, data));
  }

  info(event: string, data: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.INFO)) return;
    this.logger.log(this.getMessage(event, data));
  }

  warn(event: string, data: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.WARN)) return;
    this.logger.warn(this.getMessage(event, data));
  }

  error(event: string, data: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.ERROR)) return;
    this.logger.error(this.getMessage(event, data));
  }

  fatal(event: string, data: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.FATAL)) return;
    this.logger.fatal(this.getMessage(event, data));
  }

  private getMessage(event: string, data: Record<string, unknown>): string {
    const trace = this.tracing.getCurrentTrace();

    return JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      trace,
      traceId: trace?.traceId,
      ...data,
    });
  }
}

@Injectable()
export class RequestLogger implements NestMiddleware {
  constructor(
    private readonly logger: LoggerService,
    private readonly metrics: MetricsService,
    private readonly timing: TimingService,
    private readonly tracing: TracingService,
  ) {}

  use(request: Request, response: Response, next: NextFunction): void {
    const trace = this.tracing.createTraceContext({
      traceId: request.headers['x-trace-id'],
      traceparent: request.headers.traceparent,
    });

    this.tracing.runWithTrace(trace, () => {
      const timing = this.timing.createTiming();

      response.setHeader('x-trace-id', trace.traceId);
      response.setHeader('traceparent', trace.traceparent);
      response.on('finish', () => {
        const durationMs = Date.now() - timing.startedAt;
        const durationSeconds = Number((durationMs / 1000).toFixed(3));
        const path = request.originalUrl || request.url;
        const statusCode = response.statusCode;
        const dbMs = timing.dbMs;
        const processingMs = Math.max(0, durationMs - dbMs);

        const payload = {
          durationMs,
          durationSeconds,
          dbMs,
          processingMs,
          method: request.method,
          path,
          statusCode,
          trace,
          traceId: trace.traceId,
        };

        this.metrics.recordApiRequest({
          durationMs,
          method: request.method,
          path,
          statusCode,
        });

        if (statusCode >= 500) {
          this.logger.warn('api_request_completed', payload);
          return;
        }

        this.logger.info('api_request_completed', payload);
      });

      next();
    });
  }
}
