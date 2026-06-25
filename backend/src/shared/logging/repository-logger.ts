import { Logger } from '@nestjs/common';
import { LogLevel, shouldLog } from './log-level';

/**
 * Utility for Repository layer (Tầng 4).
 * Wraps SQL operations with duration logging.
 *
 * Usage:
 *   const repoLog = new RepositoryLogger('MyRepository');
 *   const { rows } = repoLog.measure('findByUserId', () => db.query(sql, params));
 */
export class RepositoryLogger {
  private readonly logger: Logger;

  constructor(
    context: string,
    private readonly onQueryComplete?: (durationMs: number) => void,
  ) {
    this.logger = new Logger(context);
  }

  measure<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    const start = Date.now();

    return fn().then(
      (result) => {
        const durationMs = Date.now() - start;

        this.onQueryComplete?.(durationMs);

        // Slow queries (>1s) always log at WARN; normal queries at DEBUG
        if (durationMs > 1000) {
          if (!shouldLog(LogLevel.WARN)) return result;
          this.logger.warn(
            JSON.stringify({
              event: 'repo.query',
              operation,
              durationMs,
              level: 'slow',
            }),
          );
        } else {
          if (!shouldLog(LogLevel.DEBUG)) return result;
          this.logger.debug(
            JSON.stringify({
              event: 'repo.query',
              operation,
              durationMs,
              level: 'info',
            }),
          );
        }

        return result;
      },
      (error: unknown) => {
        const durationMs = Date.now() - start;

        if (!shouldLog(LogLevel.ERROR)) throw error;
        this.logger.error(
          JSON.stringify({
            event: 'repo.error',
            operation,
            durationMs,
            error: error instanceof Error ? error.message : error,
          }),
        );
        throw error;
      },
    );
  }

  /**
   * Log raw metrics (connection pool, etc.)
   */
  debug(event: string, data?: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.DEBUG)) return;
    this.logger.debug(JSON.stringify({ event, ...data }));
  }

  info(event: string, data?: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.INFO)) return;
    this.logger.log(JSON.stringify({ event, ...data }));
  }

  warn(event: string, data?: Record<string, unknown>): void {
    if (!shouldLog(LogLevel.WARN)) return;
    this.logger.warn(JSON.stringify({ event, ...data }));
  }
}
