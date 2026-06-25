const ACCESS_TOKEN_KEY = "shop_access_token";
const FINGERPRINT_KEY = "shop_token_fingerprint";

export function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") {
    return {};
  }

  const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  const fingerprint = window.localStorage.getItem(FINGERPRINT_KEY);

  return {
    ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
    ...(fingerprint ? { "x-token-fingerprint": fingerprint } : {}),
  };
}

export function saveAuthSession(input: {
  accessToken: string;
  fingerprint: string;
}): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(ACCESS_TOKEN_KEY, input.accessToken);
  window.localStorage.setItem(FINGERPRINT_KEY, input.fingerprint);
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(FINGERPRINT_KEY);
}
