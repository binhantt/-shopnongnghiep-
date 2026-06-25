import { Logger } from '@nestjs/common';
import { LogLevel, shouldLog } from '../../shared/logging/log-level';
import { TracingService } from '../../services/observability/tracing';

/**
 * Structured business-event logger for Service layer (Tầng 3).
 * Outputs JSON with: event name, traceId, durationMs, and custom payload.
 */
export class BusinessLogger {
  private readonly logger: Logger;

  constructor(
    context: string,
    private readonly tracing?: TracingService,
  ) {
    this.logger = new Logger(context);
  }

  debug(event: string, data?: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.DEBUG)) return;
    this.logger.debug(this.toJson('debug', event, data));
  }

  info(event: string, data?: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.INFO)) return;
    this.logger.log(this.toJson('info', event, data));
  }

  warn(event: string, data?: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.WARN)) return;
    this.logger.warn(this.toJson('warn', event, data));
  }

  error(
    event: string,
    error: unknown,
    data?: Record<string, unknown>,
  ): void {
    if (!shouldLog(LogLevel.ERROR)) return;
    this.logger.error(
      this.toJson('error', event, {
        ...data,
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined,
      }),
    );
  }

  fatal(
    event: string,
    message: string,
    data?: Record<string, unknown>,
  ): void {
    if (!shouldLog(LogLevel.FATAL)) return;
    this.logger.fatal(
      this.toJson('fatal', event, { ...data, message }),
    );
  }

  /**
   * Measure + log a synchronous operation.
   */
  measureSync<T>(
    event: string,
    fn: () => T,
    data?: Record<string, unknown>,
  ): T {
    const start = Date.now();

    try {
      const result = fn();
      this.info(event, { ...data, durationMs: Date.now() - start });

      return result;
    } catch (error) {
      this.error(event, error, { ...data, durationMs: Date.now() - start });
      throw error;
    }
  }

  /**
   * Measure + log an async operation.
   */
  async measure<T>(
    event: string,
    fn: () => Promise<T>,
    data?: Record<string, unknown>,
  ): Promise<T> {
    const start = Date.now();

    try {
      const result = await fn();
      this.info(event, { ...data, durationMs: Date.now() - start });

      return result;
    } catch (error) {
      this.error(event, error, { ...data, durationMs: Date.now() - start });
      throw error;
    }
  }

  private toJson(
    level: string,
    event: string,
    data?: Record<string, unknown>,
  ): string {
    const trace = this.tracing?.getCurrentTrace();

    return JSON.stringify({
      level,
      event,
      timestamp: new Date().toISOString(),
      traceId: trace?.traceId,
      spanId: trace?.spanId,
      ...(data ?? {}),
    });
  }
}
