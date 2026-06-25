"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useAuthStore } from "../store";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize(input: {
            callback(response: { credential?: string }): void;
            client_id: string;
          }): void;
          prompt(): void;
        };
      };
    };
  }
}

const googleScriptUrl = "https://accounts.google.com/gsi/client";

export function GoogleLoginButton({
  redirectTo = "/profile",
  requiredRole,
}: Readonly<{
  redirectTo?: string;
  requiredRole?: string;
}>) {
  const router = useRouter();
  const initialized = useRef(false);
  const { isLoading, loginWithGoogle } = useAuthStore();
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  async function handleGoogleCredential(idToken?: string): Promise<void> {
    if (!idToken) {
      useAuthStore.setState({ message: "Google không trả về token" });
      return;
    }

    await loginWithGoogle({ idToken });
    const user = useAuthStore.getState().user;

    if (user && requiredRole && !user.roleCodes.includes(requiredRole)) {
      useAuthStore.setState({
        message: "Tài khoản này không có quyền admin",
        user: null,
      });
      return;
    }

    if (user) {
      router.push(redirectTo);
    }
  }

  function initializeGoogle(): boolean {
    if (!clientId || !window.google?.accounts?.id) {
      return false;
    }

    if (!initialized.current) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          void handleGoogleCredential(response.credential);
        },
      });
      initialized.current = true;
    }

    return true;
  }

  function loadGoogleScript(): void {
    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${googleScriptUrl}"]`);

    if (existingScript) {
      existingScript.addEventListener("load", () => initializeGoogle());
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.defer = true;
    script.src = googleScriptUrl;
    script.onload = () => initializeGoogle();
    document.head.appendChild(script);
  }

  function handleClick(): void {
    if (!clientId) {
      useAuthStore.setState({
        message: "Cần cấu hình NEXT_PUBLIC_GOOGLE_CLIENT_ID để đăng nhập Google",
      });
      return;
    }

    if (!initializeGoogle() || !window.google?.accounts?.id) {
      loadGoogleScript();
      useAuthStore.setState({ message: "Google đang tải, vui lòng thử lại" });
      return;
    }

    window.google.accounts.id.prompt();
  }

  return (
    <button
      className="inline-flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition-colors hover:border-green-600/50 hover:text-gray-900 disabled:opacity-60"
      disabled={isLoading}
      onClick={handleClick}
      type="button"
    >
      <span className="grid size-5 place-items-center rounded-full text-xs font-bold text-green-600">G</span>
      Đăng nhập bằng Google
    </button>
  );
}
