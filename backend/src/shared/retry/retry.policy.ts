import { Injectable, Logger } from '@nestjs/common';

export interface RetryPolicyOptions {
  baseDelayMs?: number;
  jitterRatio?: number;
  maxAttempts?: number;
  maxDelayMs?: number;
  name?: string;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  onRetry?: (error: unknown, attempt: number) => void;
}

const DEFAULT_BASE_DELAY_MS = 200;
const DEFAULT_JITTER_RATIO = 0.3;
const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_MAX_DELAY_MS = 2_000;

@Injectable()
export class RetryPolicy {
  private readonly logger = new Logger(RetryPolicy.name);

  async execute<T>(
    operation: () => Promise<T>,
    options: RetryPolicyOptions = {},
  ): Promise<T> {
    const maxAttempts = Math.max(
      1,
      Math.trunc(options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS),
    );
    const shouldRetry = options.shouldRetry ?? (() => true);

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        return await operation();
      } catch (error) {
        if (attempt >= maxAttempts || !shouldRetry(error, attempt)) {
          throw error;
        }

        options.onRetry?.(error, attempt);

        const delayMs = this.getDelayMs(attempt, options);
        this.logger.warn(
          `${options.name ?? 'operation'} retry ${attempt}/${maxAttempts - 1} after ${delayMs}ms: ${this.getErrorMessage(error)}`,
        );
        await this.sleep(delayMs);
      }
    }

    throw new Error('Retry policy exhausted');
  }

  private getDelayMs(attempt: number, options: RetryPolicyOptions): number {
    const baseDelayMs = Math.max(
      0,
      options.baseDelayMs ?? DEFAULT_BASE_DELAY_MS,
    );
    const maxDelayMs = Math.max(
      baseDelayMs,
      options.maxDelayMs ?? DEFAULT_MAX_DELAY_MS,
    );
    const jitterRatio = Math.max(
      0,
      Math.min(1, options.jitterRatio ?? DEFAULT_JITTER_RATIO),
    );
    const exponentialDelay = Math.min(
      maxDelayMs,
      baseDelayMs * 2 ** (attempt - 1),
    );
    const jitterRange = exponentialDelay * jitterRatio;
    const jitter = Math.random() * jitterRange;

    return Math.round(Math.min(maxDelayMs, exponentialDelay + jitter));
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
