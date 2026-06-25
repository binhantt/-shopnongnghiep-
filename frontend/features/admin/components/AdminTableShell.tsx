import { ExitIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoutButton } from "@/features/auth/components/LogoutButton";
import { NotificationsMenu } from "@/features/notifications/components/NotificationsMenu";
import { AdminSidebarNav } from "./AdminSidebarNav";
import { BodyScrollLock } from "./BodyScrollLock";

const BG = "#ffffff";
const CARD_BG = "#ffffff";
const SIDEBAR_BG = "#f9fafb";
const ACCENT_GREEN = "#16a34a";
const TEXT_PRIMARY = "#111827";
const TEXT_MUTED = "#6b7280";
const TEXT_DIM = "#9ca3af";
const BORDER = "#e5e7eb";

export function AdminTableShell({
  children,
  subtitle,
  title,
}: Readonly<{
  children: ReactNode;
  subtitle: string;
  title: string;
}>) {
  return (
    <main className="h-screen overflow-hidden" style={{ backgroundColor: BG, color: TEXT_PRIMARY }}>
      <BodyScrollLock />
      {/* hide sidebar scrollbar on webkit browsers */}
      <style>{`.admin-sidebar-scroll::-webkit-scrollbar { display: none; } .admin-content-scroll::-webkit-scrollbar { display: none; }`}</style>
      <div className="grid h-full w-full overflow-hidden lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* ====================== SIDEBAR ====================== */}
        <aside
          className="flex flex-col border-r lg:sticky lg:top-0 lg:h-screen"
          style={{ backgroundColor: SIDEBAR_BG, borderColor: BORDER }}
        >
          <div className="px-5 pt-6 pb-5">
            <Link className="flex items-center gap-3" href="/admin/dashboard">
              <div
                className="grid size-9 place-items-center rounded-lg text-sm font-bold tracking-tight text-white"
                style={{ backgroundColor: ACCENT_GREEN }}
              >
                GH
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight" style={{ color: TEXT_PRIMARY }}>Quản trị</p>
                <p style={{ color: TEXT_DIM, fontSize: "0.7rem", letterSpacing: "0.02em" }}>
                  GreenHarvest
                </p>
              </div>
            </Link>
          </div>

          <div className="mx-5 h-px" style={{ backgroundColor: BORDER }} />

          <div
            className="mt-4 flex-1 overflow-y-auto px-3 admin-sidebar-scroll"
            style={{ scrollbarWidth: "none" }}
          >
            <p
              className="mb-2 px-3 text-[0.6rem] font-semibold uppercase tracking-widest"
              style={{ color: TEXT_DIM }}
            >
              Menu
            </p>
            <AdminSidebarNav />
          </div>

          <div className="border-t px-3 py-3" style={{ borderColor: BORDER }}>
            <LogoutButton
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100"
              label={
                <>
                  <ExitIcon className="size-4" />
                  Thoát admin
                </>
              }
              redirectTo="/admin/login"
            />
          </div>
        </aside>

        {/* ====================== CONTENT ====================== */}
        <section className="flex min-w-0 flex-col overflow-hidden">
          {/* Header */}
          <header
            className="sticky top-0 z-10 border-b"
            style={{ backgroundColor: BG, borderColor: BORDER }}
          >
            <div className="flex items-center justify-between px-6 py-3">
              <nav className="flex items-center gap-1.5 text-xs" style={{ color: TEXT_MUTED }}>
                <Link href="/admin/dashboard" className="transition-colors hover:text-gray-900" style={{ color: TEXT_MUTED }}>
                  Admin
                </Link>
                <span>/</span>
                <span className="font-medium" style={{ color: ACCENT_GREEN }}>
                  {title}
                </span>
              </nav>
              <div className="flex items-center gap-2">
                <NotificationsMenu scope="admin" variant="admin" />
                <Link
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors hover:bg-gray-50"
                  style={{ borderColor: BORDER, color: TEXT_MUTED }}
                  href="/"
                >
                  <svg fill="none" height="14" viewBox="0 0 24 24" width="14" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  Xem cửa hàng
                </Link>
              </div>
            </div>
            <div className="border-t px-6 pb-3 pt-2" style={{ borderColor: BORDER }}>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: TEXT_MUTED }}>
                {subtitle}
              </p>
              <h1 className="mt-0.5 text-2xl font-semibold tracking-tight" style={{ color: TEXT_PRIMARY }}>
                {title}
              </h1>
            </div>
          </header>

          {/* Page content */}
          <div
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden admin-content-scroll"
            style={{ backgroundColor: BG, scrollbarWidth: "none" }}
          >
            <div className="space-y-5 px-6 py-6">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
