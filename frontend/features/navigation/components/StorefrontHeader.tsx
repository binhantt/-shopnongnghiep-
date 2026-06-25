"use client";

import { BackpackIcon, ExitIcon, MagnifyingGlassIcon, PersonIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useEffect } from "react";
import { LogoutButton } from "@/features/auth/components/LogoutButton";
import { NotificationsMenu } from "@/features/notifications/components/NotificationsMenu";
import { useProfileStore } from "@/features/profile/store";
import { ThemeToggle } from "@/features/theme/components/ThemeToggle";

export function StorefrontHeader() {
  const { loadProfile, profile } = useProfileStore();
  const isLoggedIn = Boolean(profile);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  return (
    <header className="sticky top-0 z-40 border-b shadow-sm" style={{ backgroundColor: "var(--shop-surface)", borderColor: "var(--shop-border)", color: "var(--shop-text)" }}>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link className="mr-auto text-2xl font-extrabold tracking-tight" style={{ color: "var(--green-700)" }} href="/">
          Green<span className="text-green-500">Harvest</span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-medium lg:flex" style={{ color: "var(--shop-muted)" }}>
          <Link className="rounded-lg px-3 py-2 transition-colors whitespace-nowrap hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white" href="/#home">
            Trang chủ
          </Link>
          <Link className="rounded-lg px-3 py-2 transition-colors whitespace-nowrap hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white" href="/#categories">
            Danh mục
          </Link>
          <Link className="rounded-lg px-3 py-2 transition-colors whitespace-nowrap hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white" href="/#products">
            Sản phẩm
          </Link>
          <Link className="rounded-lg px-3 py-2 transition-colors whitespace-nowrap hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white" href="/#mission">
            Sứ mệnh
          </Link>
          <Link className="rounded-lg px-3 py-2 transition-colors whitespace-nowrap hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white" href="/#support">
            Hỗ trợ
          </Link>
          <Link className="rounded-lg px-3 py-2 transition-colors whitespace-nowrap hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white" href="/#shipping">
            Vận chuyển
          </Link>
        </nav>

        <form action="/" className="hidden h-9 w-52 items-center gap-2 rounded-full border px-4 text-sm transition-all focus-within:ring-2 focus-within:ring-green-500/30 xl:flex" style={{ backgroundColor: "var(--shop-bg)", color: "var(--shop-muted)", borderColor: "var(--shop-border)" }}>
          <MagnifyingGlassIcon className="size-4 shrink-0" style={{ color: "var(--shop-muted)" }} />
          <input
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            style={{ color: "var(--shop-text)" }}
            name="q"
            placeholder="Tìm sản phẩm..."
            type="search"
          />
        </form>

        <div className="flex items-center gap-1">
          {isLoggedIn ? (
            <>
              <NotificationsMenu scope="me" />
              <Link
                aria-label="Tài khoản"
                className="grid size-9 place-items-center rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
                href="/profile"
                style={{ color: "var(--shop-muted)" }}
                title="Tài khoản"
              >
                <PersonIcon className="size-5" />
              </Link>
              <LogoutButton
                ariaLabel="Đăng xuất"
                className="hidden size-9 place-items-center rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60 sm:grid"
                label={<ExitIcon className="size-5" style={{ color: "var(--shop-muted)" }} />}
                redirectTo="/"
                title="Đăng xuất"
              />
            </>
          ) : (
            <Link
              className="grid h-9 min-w-16 place-items-center rounded-full px-3 text-xs font-bold transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
              href="/login"
              style={{ color: "var(--shop-muted)" }}
            >
              Đăng nhập
            </Link>
          )}
          <ThemeToggle />
          <Link
            aria-label="Giỏ hàng"
            className="grid size-9 place-items-center rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
            href="/cart"
            style={{ color: "var(--shop-muted)" }}
            title="Giỏ hàng"
          >
            <BackpackIcon className="size-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
