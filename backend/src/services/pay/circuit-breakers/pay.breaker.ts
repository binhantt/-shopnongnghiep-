import { Injectable } from '@nestjs/common';
import { getEnv } from '../../../shared/env';
import { BulkheadFactory } from '../../../shared/bulkheads/bulkhead.factory';
import type { Bulkhead } from '../../../shared/bulkheads/bulkhead.interface';
import { CircuitBreakerFactory } from '../../../shared/circuit-breakers/circuit-breaker.factory';
import type { CircuitBreaker } from '../../../shared/circuit-breakers/circuit-breaker.interface';
import { HttpRequestError } from '../../../shared/http/http-client';

@Injectable()
export class PayCircuitBreaker {
  private readonly sePayBulkhead: Bulkhead;
  private readonly sePayBreaker: CircuitBreaker;

  constructor(
    bulkheadFactory: BulkheadFactory,
    circuitBreakerFactory: CircuitBreakerFactory,
  ) {
    this.sePayBulkhead = bulkheadFactory.create({
      maxConcurrent: Number(getEnv('PAY_SEPAY_BULKHEAD_MAX_CONCURRENT', '4')),
      maxQueue: Number(getEnv('PAY_SEPAY_BULKHEAD_MAX_QUEUE', '20')),
      name: 'sepay',
    });
    this.sePayBreaker = circuitBreakerFactory.create({
      failureThreshold: Number(getEnv('PAY_BREAKER_FAILURE_THRESHOLD', '3')),
      name: 'sepay',
      openMs: Number(getEnv('PAY_BREAKER_OPEN_MS', '30000')),
      shouldRecordFailure: (error) => !this.isSePayAuthError(error),
      successThreshold: Number(getEnv('PAY_BREAKER_SUCCESS_THRESHOLD', '2')),
      timeoutMs: Number(getEnv('PAY_BREAKER_TIMEOUT_MS', '5000')),
    });
  }

  executeSePay<T>(operation: () => Promise<T>): Promise<T> {
    return this.sePayBulkhead.execute(() => this.sePayBreaker.execute(operation));
  }

  getSePayState(): string {
    return this.sePayBreaker.getState();
  }

  getSePayBulkheadStats() {
    return this.sePayBulkhead.getStats();
  }

  private isSePayAuthError(error: unknown): boolean {
    return (
      error instanceof HttpRequestError &&
      (error.status === 401 || error.status === 403)
    );
  }
}
