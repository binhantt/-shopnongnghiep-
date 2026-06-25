import {
  getConfiguredApiBaseUrl,
  getFallbackApiBaseUrl,
  getLocalApiBaseUrl,
} from "./base-url";
import { getAuthHeaders } from "./auth-session";
import { withExponentialBackoff } from "./exponential-backoff";
import { logger } from "../lib/logger";

function getApiBaseUrl(): string {
  const configuredApiUrl = getConfiguredApiBaseUrl();

  if (configuredApiUrl) {
    return configuredApiUrl;
  }

  if (typeof window !== "undefined") {
    return getLocalApiBaseUrl(window.location.hostname);
  }

  return getFallbackApiBaseUrl();
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  retry?: boolean | RetryConfig;
};

interface RetryConfig {
  attempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const request = () => fetchApi<T>(path, options);
  const retryConfig = getRetryConfig(options);

  if (!retryConfig) {
    return request();
  }

  return withExponentialBackoff(request, {
    ...retryConfig,
    shouldRetry: shouldRetryApiRequest,
  });
}

async function fetchApi<T>(path: string, options: RequestOptions): Promise<T> {
  const { retry, ...fetchOptions } = options;
  void retry;

  const url = `${getApiBaseUrl()}${path.trim()}`;

  logger.debug("api.request", {
    method: fetchOptions.method ?? "GET",
    path,
  });

  const response = await fetch(url, {
    ...fetchOptions,
    credentials: "include",
    headers: {
      "content-type": "application/json",
      ...getAuthHeaders(),
      ...fetchOptions.headers,
    },
    body: fetchOptions.body ? JSON.stringify(fetchOptions.body) : undefined,
  });

  // Nếu 401 -> thử refresh token rồi retry 1 lần
  if (response.status === 401) {
    const refreshed = await tryRefreshToken();

    if (refreshed) {
      // Retry request với token mới
      const retryUrl = `${getApiBaseUrl()}${path.trim()}`;
      const retryResponse = await fetch(retryUrl, {
        ...fetchOptions,
        credentials: "include",
        headers: {
          "content-type": "application/json",
          ...getAuthHeaders(),
          ...fetchOptions.headers,
        },
        body: fetchOptions.body ? JSON.stringify(fetchOptions.body) : undefined,
      });

      if (retryResponse.ok) {
        logger.debug("api.response", {
          method: fetchOptions.method ?? "GET",
          path,
          status: retryResponse.status,
        });
        return (await retryResponse.json()) as T;
      }

      const retryError = await retryResponse.json().catch(() => null) as { message?: string } | null;
      logger.error("api.error", {
        status: retryResponse.status,
        path,
        message: retryError?.message ?? null,
      });
      throw new ApiRequestError(
        retryError?.message ?? "Khong the ket noi API",
        retryResponse.status,
      );
    }
  }

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;

    logger.error("api.error", {
      status: response.status,
      path,
      message: error?.message ?? null,
    });

    throw new ApiRequestError(
      error?.message ?? "Khong the ket noi API",
      response.status,
    );
  }

  logger.debug("api.response", {
    method: fetchOptions.method ?? "GET",
    path,
    status: response.status,
  });

  return (await response.json()) as T;
}

/** Gọi POST /auth/refresh để lấy access token mới (httpOnly cookie) */
async function tryRefreshToken(): Promise<boolean> {
  try {
    const refreshResponse = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
    });
    return refreshResponse.ok;
  } catch {
    return false;
  }
}

function getRetryConfig(options: RequestOptions): RetryConfig | null {
  if (options.retry === false) {
    return null;
  }

  if (typeof options.retry === "object") {
    return options.retry;
  }

  const method = options.method?.toUpperCase() ?? "GET";

  if (options.retry === true || method === "GET" || method === "HEAD") {
    return {};
  }

  return null;
}

function shouldRetryApiRequest(error: unknown): boolean {
  if (!(error instanceof ApiRequestError)) {
    return true;
  }

  return error.status === 408 || error.status === 429 || Boolean(error.status && error.status >= 500);
}
