import { AuthForm } from "@/features/auth/components/AuthForm";
import { GoogleLoginButton } from "@/features/auth/components/GoogleLoginButton";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="grid h-screen place-items-center overflow-hidden bg-white px-4 text-gray-900 dark:bg-[var(--shop-bg)] dark:text-[var(--shop-text)]">
      <section className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-6 dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
        <Link className="mb-6 flex items-center gap-3" href="/">
          <div className="grid size-11 place-items-center rounded-lg bg-green-600 text-lg font-bold text-white">
            GH
          </div>
          <div>
            <p className="text-lg font-semibold leading-5 text-gray-900 dark:text-[var(--shop-text)]">GreenHarvest</p>
            <p className="text-xs text-gray-400 dark:text-[var(--shop-muted)]">Tạo tài khoản mới</p>
          </div>
        </Link>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-[var(--shop-text)]">Đăng ký</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-[var(--shop-muted)]">
          Tạo tài khoản để lưu địa chỉ giao hàng và theo dõi đơn.
        </p>
        <div className="mt-6">
          <AuthForm mode="register" />
        </div>
        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-gray-200 dark:bg-[var(--shop-border)]" />
          <span className="text-xs font-semibold uppercase text-gray-400 dark:text-[var(--shop-muted)]">Hoặc</span>
          <span className="h-px flex-1 bg-gray-200 dark:bg-[var(--shop-border)]" />
        </div>
        <GoogleLoginButton />
        <p className="mt-5 text-sm text-gray-500 dark:text-[var(--shop-muted)]">
          Đã có tài khoản?{" "}
          <Link className="font-semibold text-green-600 hover:underline" href="/login">
            Đăng nhập
          </Link>
        </p>
      </section>
    </main>
  );
}
