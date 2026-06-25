import { Injectable, Logger } from '@nestjs/common';
import { RetryPolicy } from '../retry/retry.policy';

export interface HttpRequestOptions {
  headers?: Record<string, string>;
  method?: string;
  retry?: {
    baseDelayMs?: number;
    jitterRatio?: number;
    maxAttempts?: number;
    maxDelayMs?: number;
  };
}

@Injectable()
export class HttpClient {
  private readonly logger = new Logger(HttpClient.name);

  constructor(private readonly retry: RetryPolicy) {}

  async getJson<T>(url: string, options: HttpRequestOptions = {}): Promise<T> {
    this.logger.log(
      JSON.stringify({
        event: 'http.request',
        url,
        method: options.method ?? 'GET',
      }),
    );

    return this.retry.execute(
      () => this.fetchJson<T>(url, options),
      {
        baseDelayMs: options.retry?.baseDelayMs ?? 250,
        jitterRatio: options.retry?.jitterRatio ?? 0.35,
        maxAttempts: options.retry?.maxAttempts ?? 3,
        maxDelayMs: options.retry?.maxDelayMs ?? 2_500,
        name: `${options.method ?? 'GET'} ${url}`,
        shouldRetry: (error) => this.isRetryableError(error),
        onRetry: (error, attempt) => {
          this.logger.warn(
            JSON.stringify({
              event: 'http.retry',
              url,
              attempt,
              maxAttempts: options.retry?.maxAttempts ?? 3,
              error: error instanceof Error ? error.message : error,
            }),
          );
        },
      },
    );
  }

  private async fetchJson<T>(
    url: string,
    options: HttpRequestOptions,
  ): Promise<T> {
    const start = Date.now();

    try {
      const response = await fetch(url, {
        headers: options.headers,
        method: options.method ?? 'GET',
      });

      const durationMs = Date.now() - start;

      if (!response.ok) {
        this.logger.error(
          JSON.stringify({
            event: 'http.error',
            url,
            statusCode: response.status,
            durationMs,
            method: options.method ?? 'GET',
          }),
        );
        throw new HttpRequestError(url, response.status);
      }

      this.logger.log(
        JSON.stringify({
          event: 'http.success',
          url,
          statusCode: response.status,
          durationMs,
          method: options.method ?? 'GET',
        }),
      );

      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof HttpRequestError) {
        throw error;
      }

      const durationMs = Date.now() - start;
      this.logger.error(
        JSON.stringify({
          event: 'http.error',
          url,
          durationMs,
          error: error instanceof Error ? error.message : error,
        }),
      );
      throw error;
    }
  }

  private isRetryableError(error: unknown): boolean {
    if (error instanceof HttpRequestError) {
      return error.status === 408 || error.status === 429 || error.status >= 500;
    }

    return error instanceof Error;
  }
}

export class HttpRequestError extends Error {
  constructor(
    readonly url: string,
    readonly status: number,
  ) {
    super(`HTTP ${status} ${url}`);
  }
}
