"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "../store";

type AuthMode = "login" | "register";

export function AuthForm({
  mode,
  requiredRole,
  redirectTo = "/profile",
}: Readonly<{ mode: AuthMode; redirectTo?: string; requiredRole?: string }>) {
  const router = useRouter();
  const { isLoading, login, message, register } = useAuthStore();
  const isRegister = mode === "register";

  async function submit(formData: FormData) {
    if (isRegister) {
      await register({
        email: String(formData.get("email") ?? ""),
        fullName: String(formData.get("fullName") ?? ""),
        password: String(formData.get("password") ?? ""),
      });
    } else {
      await login({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      });
    }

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

  return (
    <form action={submit} className="space-y-4">
      {isRegister ? (
        <label className="block">
          <span className="text-sm font-medium text-gray-600">Họ và tên</span>
          <input
            className="mt-2 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none ring-green-600/10 transition-all focus:border-green-600/50 focus:ring-4"
            name="fullName"
            placeholder="Nguyễn Văn A"
            required
          />
        </label>
      ) : null}

      <label className="block">
        <span className="text-sm font-medium text-gray-600">Email</span>
        <input
          className="mt-2 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none ring-green-600/10 transition-all focus:border-green-600/50 focus:ring-4"
          name="email"
          placeholder="ban@example.com"
          required
          type="email"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-gray-600">Mật khẩu</span>
        <input
          className="mt-2 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none ring-green-600/10 transition-all focus:border-green-600/50 focus:ring-4"
          minLength={8}
          name="password"
          placeholder="Tối thiểu 8 ký tự"
          required
          type="password"
        />
      </label>

      <button
        className="h-11 w-full rounded-lg bg-green-600 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:opacity-60"
        disabled={isLoading}
      >
        {isLoading ? "Đang xử lý..." : isRegister ? "Đăng ký" : "Đăng nhập"}
      </button>

      {message ? <p className="text-sm text-green-600">{message}</p> : null}
    </form>
  );
}
