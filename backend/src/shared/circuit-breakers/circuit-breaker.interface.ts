export interface CircuitBreakerOptions {
  failureThreshold: number;
  name: string;
  openMs: number;
  shouldRecordFailure?: (error: unknown) => boolean;
  successThreshold: number;
  timeoutMs: number;
}

export interface CircuitBreaker {
  execute<T>(operation: () => Promise<T>): Promise<T>;
  getState(): CircuitBreakerState;
}

export type CircuitBreakerState = 'closed' | 'half_open' | 'open';
