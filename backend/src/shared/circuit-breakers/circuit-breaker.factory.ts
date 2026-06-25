import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import type {
  CircuitBreaker,
  CircuitBreakerOptions,
  CircuitBreakerState,
} from './circuit-breaker.interface';

@Injectable()
export class CircuitBreakerFactory {
  create(options: CircuitBreakerOptions): CircuitBreaker {
    return new InMemoryCircuitBreaker(options);
  }
}

class InMemoryCircuitBreaker implements CircuitBreaker {
  private readonly logger = new Logger(InMemoryCircuitBreaker.name);
  private failureCount = 0;
  private openedAt = 0;
  private state: CircuitBreakerState = 'closed';
  private successCount = 0;

  constructor(private readonly options: CircuitBreakerOptions) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    this.assertAvailable();

    try {
      const result = await this.withTimeout(operation);
      this.onSuccess();

      return result;
    } catch (error) {
      this.onFailure(error);
      throw error;
    }
  }

  getState(): CircuitBreakerState {
    this.refreshHalfOpen();

    return this.state;
  }

  private assertAvailable(): void {
    this.refreshHalfOpen();

    if (this.state === 'open') {
      throw new ServiceUnavailableException(
        `${this.options.name} đang bận`,
      );
    }
  }

  private refreshHalfOpen(): void {
    if (
      this.state === 'open' &&
      Date.now() - this.openedAt >= this.options.openMs
    ) {
      this.state = 'half_open';
      this.successCount = 0;
    }
  }

  private async withTimeout<T>(operation: () => Promise<T>): Promise<T> {
    let timeout: NodeJS.Timeout | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeout = setTimeout(
        () => reject(new Error(`${this.options.name} timeout`)),
        this.options.timeoutMs,
      );
    });

    try {
      return await Promise.race([operation(), timeoutPromise]);
    } finally {
      if (timeout) {
        clearTimeout(timeout);
      }
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;

    if (this.state !== 'half_open') {
      return;
    }

    this.successCount += 1;

    if (this.successCount >= this.options.successThreshold) {
      this.state = 'closed';
      this.successCount = 0;
      this.logger.log(`${this.options.name} circuit closed`);
    }
  }

  private onFailure(error: unknown): void {
    if (this.options.shouldRecordFailure?.(error) === false) {
      return;
    }

    this.failureCount += 1;
    this.successCount = 0;

    if (
      this.state === 'half_open' ||
      this.failureCount >= this.options.failureThreshold
    ) {
      this.state = 'open';
      this.openedAt = Date.now();
      this.logger.warn(
        `${this.options.name} circuit opened: ${this.getErrorMessage(error)}`,
      );
    }
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
