const LOCAL_API_URL = "http://127.0.0.1:3000/api";

function cleanApiUrl(value: string | undefined): string | null {
  const apiUrl = value?.trim().replace(/\/+$/, "");

  return apiUrl ? apiUrl : null;
}

export function getConfiguredApiBaseUrl(): string | null {
  return (
    cleanApiUrl(process.env.NEXT_PUBLIC_API_URL) ??
    cleanApiUrl(process.env.NEXT_PUBLIC_LIC_API_URL) ??
    cleanApiUrl(process.env.NEXT_LIC_API_URL)
  );
}

export function getConfiguredServerApiBaseUrl(): string | null {
  return (
    cleanApiUrl(process.env.BACKEND_API_URL) ??
    cleanApiUrl(process.env.NEXT_LIC_API_URL)
  );
}

export function getLocalApiBaseUrl(host = "127.0.0.1"): string {
  return `http://${host}:3000/api`;
}

export function getFallbackApiBaseUrl(): string {
  return LOCAL_API_URL;
}
