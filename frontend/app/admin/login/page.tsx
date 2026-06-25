"use client";

import { EyeNoneIcon, EyeOpenIcon, UpdateIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/features/auth/store";
import { adminUi } from "@/features/admin/components/admin-ui-tokens";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isLoading, message, login, clearMessage } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearMessage();
    await login({ email, password });

    const user = useAuthStore.getState().user;
    if (user && !user.roleCodes.includes("admin")) {
      useAuthStore.setState({
        message: "Tài khoản này không có quyền admin",
        user: null,
      });
      return;
    }

    if (user) {
      router.push("/admin/dashboard");
    }
  }

  return (
    <main className="relative flex h-screen overflow-hidden bg-white">
      {/* Decorative left panel */}
      <div className="hidden w-[420px] shrink-0 bg-gradient-to-br from-green-900 via-green-800 to-emerald-700 p-10 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-2.5 backdrop-blur-sm">
            <div className="grid size-10 place-items-center rounded-xl bg-white/90 text-lg font-bold text-green-800">
              GH
            </div>
            <div>
              <p className="text-sm font-bold text-white">GreenHarvest</p>
              <p className="text-xs text-green-300">Trang quản trị</p>
            </div>
          </div>
          <div className="mt-16">
            <h1 className="text-3xl font-bold leading-tight text-white">
              Quản lý cửa hàng
              <br />
              hiệu quả hơn
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-green-200">
              Dashboard trực quan giúp bạn kiểm soát danh mục, sản phẩm, đơn hàng và người dùng dễ dàng.
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm text-green-200">
            <span className="grid size-7 place-items-center rounded-full bg-white/15 text-xs text-white">◆</span>
            Quản lý danh mục & sản phẩm
          </div>
          <div className="flex items-center gap-3 text-sm text-green-200">
            <span className="grid size-7 place-items-center rounded-full bg-white/15 text-xs text-white">◆</span>
            Theo dõi đơn hàng thời gian thực
          </div>
          <div className="flex items-center gap-3 text-sm text-green-200">
            <span className="grid size-7 place-items-center rounded-full bg-white/15 text-xs text-white">◆</span>
            Báo cáo doanh thu chi tiết
          </div>
        </div>
        <p className="text-xs text-green-400">© 2026 GreenHarvest Admin. All rights reserved.</p>
      </div>

      {/* Form side */}
      <div className="flex flex-1 items-center justify-center px-4">
        <section className="w-full max-w-sm">
          {/* Mobile branding */}
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-green-700 to-emerald-600 text-xl font-bold text-white shadow-md">
              GH
            </div>
            <h1 className="text-xl font-bold text-gray-900">GreenHarvest</h1>
            <p className="mt-1 text-sm" style={{ color: adminUi.muted }}>Trang quản trị</p>
          </div>

          <div className="rounded-2xl border p-8 shadow-lg shadow-gray-200/50" style={{ backgroundColor: "white", borderColor: adminUi.border }}>
            <div className="hidden lg:block">
              <div className="flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-xl text-lg font-bold text-white shadow-sm" style={{ backgroundColor: adminUi.accent }}>
                  GH
                </div>
                <div>
                  <p className="text-base font-bold" style={{ color: adminUi.zincText }}>GreenHarvest</p>
                  <p className="text-xs" style={{ color: adminUi.muted }}>Trang quản trị</p>
                </div>
              </div>
              <h1 className="mt-6 text-2xl font-bold" style={{ color: adminUi.zincText }}>Đăng nhập</h1>
              <p className="mt-1.5 text-sm" style={{ color: adminUi.muted }}>
                Đăng nhập để quản lý danh mục, sản phẩm, đơn hàng và người dùng.
              </p>
            </div>

            <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          {/* Email */}
          <label className="block">
            <span className="text-sm font-medium" style={{ color: adminUi.zincText }}>
              Email
            </span>
            <input
              className="mt-1.5 flex h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none transition-all"
              style={{
                borderColor: adminUi.border,
                color: adminUi.zincText,
              }}
              onFocus={(e) => (e.target.style.borderColor = adminUi.accent)}
              onBlur={(e) => (e.target.style.borderColor = adminUi.border)}
              name="email"
              placeholder="admin@example.com"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          {/* Password */}
          <label className="block">
            <span className="text-sm font-medium" style={{ color: adminUi.zincText }}>
              Mật khẩu
            </span>
            <div className="relative mt-1.5">
              <input
                className="flex h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none transition-all"
                style={{
                  borderColor: adminUi.border,
                  color: adminUi.zincText,
                  paddingRight: "2.5rem",
                }}
                onFocus={(e) => (e.target.style.borderColor = adminUi.accent)}
                onBlur={(e) => (e.target.style.borderColor = adminUi.border)}
                minLength={8}
                name="password"
                placeholder="Tối thiểu 8 ký tự"
                required
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                className="absolute right-2.5 top-1/2 -translate-y-1/2"
                style={{ color: adminUi.muted }}
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                type="button"
              >
                {showPassword ? <EyeNoneIcon /> : <EyeOpenIcon />}
              </button>
            </div>
          </label>

          {/* Submit */}
          <button
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white transition-opacity disabled:opacity-60"
            style={{ backgroundColor: adminUi.accent }}
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? (
              <>
                <UpdateIcon className="animate-spin" />
                Đang đăng nhập...
              </>
            ) : (
              "Đăng nhập"
            )}
          </button>

          {/* Message */}
          {message ? (
            <p
              className="rounded-lg px-3 py-2 text-sm"
              style={{
                backgroundColor: message === "Đăng nhập thành công" ? adminUi.grassBg : adminUi.amberBg,
                color: message === "Đăng nhập thành công" ? adminUi.grassText : adminUi.amberText,
              }}
            >
              {message}
            </p>
          ) : null}
        </form>
          </div>
        </section>
      </div>
    </main>
  );
}
