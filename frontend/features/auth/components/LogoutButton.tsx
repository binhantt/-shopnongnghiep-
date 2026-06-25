"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { clearAuthSession } from "@/shared/api/auth-session";
import { authApi } from "../api";

export function LogoutButton({
  ariaLabel,
  className,
  label = "Đăng xuất",
  redirectTo,
  title,
}: Readonly<{
  ariaLabel?: string;
  className: string;
  label?: ReactNode;
  redirectTo: string;
  title?: string;
}>) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout(): Promise<void> {
    setIsLoading(true);

    try {
      await authApi.logout();
    } catch {
      // Local cleanup still matters when the server session is already invalid.
    } finally {
      clearAuthSession();
      clearBrowserCookies();
      window.location.href = redirectTo;
    }
  }

  return (
    <button
      aria-label={ariaLabel}
      className={className}
      disabled={isLoading}
      onClick={() => void handleLogout()}
      title={title}
      type="button"
    >
      {isLoading ? "Đang đăng xuất..." : label}
    </button>
  );
}

function clearBrowserCookies(): void {
  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0]?.trim();

    if (!name) {
      return;
    }

    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
}
