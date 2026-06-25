import { cookies } from "next/headers";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getConfiguredServerApiBaseUrl, getLocalApiBaseUrl } from "./base-url";

export class ServerApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function getApiBaseUrl(): Promise<string> {
  const configuredApiUrl = getConfiguredServerApiBaseUrl();

  if (configuredApiUrl) {
    return configuredApiUrl;
  }

  const host = (await headers()).get("host")?.split(":")[0] ?? "127.0.0.1";

  return getLocalApiBaseUrl(host);
}

export async function serverApiRequest<T>(path: string): Promise<T> {
  const cookieHeader = (await cookies()).toString();
  const response = await fetch(`${await getApiBaseUrl()}${path.trim()}`, {
    cache: "no-store",
    headers: { cookie: cookieHeader },
  });

  if (response.status === 401) {
    redirect("/admin/login");
  }

  if (!response.ok) {
    throw new ServerApiError(`API ${path} failed with ${response.status}`, response.status);
  }

  return (await response.json()) as T;
}

export async function serverApiMutation<T>(
  path: string,
  options: Readonly<{
    body?: unknown;
    method: "POST" | "PATCH" | "DELETE";
  }>,
): Promise<T> {
  const cookieHeader = (await cookies()).toString();
  const response = await fetch(`${await getApiBaseUrl()}${path.trim()}`, {
    method: options.method,
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      cookie: cookieHeader,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 401) {
    redirect("/admin/login");
  }

  if (!response.ok) {
    throw new ServerApiError(`API ${path} failed with ${response.status}`, response.status);
  }

  return (await response.json().catch(() => ({ ok: true }))) as T;
}

export async function serverApiFormMutation<T>(
  path: string,
  options: Readonly<{
    body: FormData;
    method: "POST" | "PATCH";
  }>,
): Promise<T> {
  const cookieHeader = (await cookies()).toString();
  const response = await fetch(`${await getApiBaseUrl()}${path.trim()}`, {
    method: options.method,
    cache: "no-store",
    headers: { cookie: cookieHeader },
    body: options.body,
  });

  if (response.status === 401) {
    redirect("/admin/login");
  }

  if (!response.ok) {
    throw new ServerApiError(`API ${path} failed with ${response.status}`, response.status);
  }

  return (await response.json().catch(() => ({ ok: true }))) as T;
}
