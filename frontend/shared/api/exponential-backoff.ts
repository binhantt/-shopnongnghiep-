export interface RetryOptions {
  attempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  shouldRetry?(error: unknown, attempt: number): boolean;
}

const defaultRetryOptions = {
  attempts: 3,
  baseDelayMs: 250,
  maxDelayMs: 2500,
};

export async function withExponentialBackoff<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const attempts = options.attempts ?? defaultRetryOptions.attempts;
  const baseDelayMs = options.baseDelayMs ?? defaultRetryOptions.baseDelayMs;
  const maxDelayMs = options.maxDelayMs ?? defaultRetryOptions.maxDelayMs;
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (attempt >= attempts || options.shouldRetry?.(error, attempt) === false) {
        throw error;
      }

      await sleep(getBackoffDelay(attempt, baseDelayMs, maxDelayMs));
    }
  }

  throw lastError;
}

function getBackoffDelay(
  attempt: number,
  baseDelayMs: number,
  maxDelayMs: number,
): number {
  const exponentialDelay = baseDelayMs * 2 ** (attempt - 1);
  const jitter = Math.floor(Math.random() * baseDelayMs);

  return Math.min(exponentialDelay + jitter, maxDelayMs);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}
