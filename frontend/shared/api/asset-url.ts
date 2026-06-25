import { getConfiguredApiBaseUrl, getFallbackApiBaseUrl } from "./base-url";

const API_BASE_URL = getConfiguredApiBaseUrl() ?? getFallbackApiBaseUrl();

export function getAssetUrl(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  if (/^(https?:|data:|blob:)/.test(value)) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${API_BASE_URL.replace(/\/api\/?$/, "")}${value}`;
  }

  return value;
}
