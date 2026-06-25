import { AuthForm } from "@/features/auth/components/AuthForm";
import { GoogleLoginButton } from "@/features/auth/components/GoogleLoginButton";
import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="relative flex h-screen overflow-hidden bg-white">
      {/* Decorative left panel */}
      <div className="hidden w-[420px] shrink-0 bg-gradient-to-br from-green-700 via-green-600 to-green-500 p-10 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-2.5 backdrop-blur-sm">
            <div className="grid size-10 place-items-center rounded-xl bg-white text-lg font-bold text-green-700">
              GH
            </div>
            <div>
              <p className="text-sm font-bold text-white">GreenHarvest</p>
              <p className="text-xs text-green-200">Nông sản hữu cơ</p>
            </div>
          </div>
          <div className="mt-16">
            <h1 className="text-3xl font-bold leading-tight text-white">
              Thực phẩm tươi sạch
              <br />
              cho cuộc sống khỏe mạnh
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-green-100">
              Lựa chọn đa dạng rau củ, trái cây và nông sản an toàn với nguồn gốc rõ ràng.
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm text-green-100">
            <span className="grid size-7 place-items-center rounded-full bg-white/20 text-xs text-white">✓</span>
            Giao hàng tận nơi
          </div>
          <div className="flex items-center gap-3 text-sm text-green-100">
            <span className="grid size-7 place-items-center rounded-full bg-white/20 text-xs text-white">✓</span>
            Thanh toán an toàn
          </div>
          <div className="flex items-center gap-3 text-sm text-green-100">
            <span className="grid size-7 place-items-center rounded-full bg-white/20 text-xs text-white">✓</span>
            Hỗ trợ 24/7
          </div>
        </div>
        <p className="text-xs text-green-300">© 2026 GreenHarvest. All rights reserved.</p>
      </div>

      {/* Form side */}
      <div className="flex flex-1 items-center justify-center px-4">
        <section className="w-full max-w-md">
          {/* Mobile branding */}
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-green-600 to-green-500 text-xl font-bold text-white shadow-md">
              GH
            </div>
            <h1 className="text-xl font-bold text-gray-900">GreenHarvest</h1>
            <p className="mt-1 text-sm text-gray-500">Đăng nhập tài khoản</p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg shadow-gray-200/50">
            <div className="hidden lg:block">
              <div className="flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-green-600 to-green-500 text-lg font-bold text-white shadow-sm">
                  GH
                </div>
                <div>
                  <p className="text-base font-bold text-gray-900">GreenHarvest</p>
                  <p className="text-xs text-gray-400">Đăng nhập tài khoản</p>
                </div>
              </div>
              <h1 className="mt-6 text-2xl font-bold text-gray-900">Chào mừng trở lại</h1>
              <p className="mt-1.5 text-sm text-gray-500">
                Xem thông tin cá nhân và lịch sử đơn hàng của bạn.
              </p>
            </div>

            <div className="mt-6 lg:mt-6">
              <AuthForm mode="login" />
            </div>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Hoặc</span>
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <GoogleLoginButton />

            <p className="mt-6 text-center text-sm text-gray-500">
              Chưa có tài khoản?{" "}
              <Link className="font-semibold text-green-600 hover:text-green-700 hover:underline" href="/register">
                Đăng ký
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
