"use client";

import {
  ActivityLogIcon,
  BarChartIcon,
  ChatBubbleIcon,
  CubeIcon,
  DashboardIcon,
  GearIcon,
  ImageIcon,
  LayersIcon,
  PersonIcon,
  ReaderIcon,
  TokensIcon,
} from "@radix-ui/react-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";

type NavItem = {
  href: string;
  icon: ComponentType<{ className?: string }>;
  label: string;
};

const links: NavItem[] = [
  { label: "Tổng quan", href: "/admin/dashboard", icon: DashboardIcon },
  { label: "Doanh thu", href: "/admin/dashboard/revenue", icon: BarChartIcon },
  { label: "Hero backend", href: "/admin/dashboard/hero", icon: ImageIcon },
  { label: "Danh mục", href: "/admin/dashboard/categories", icon: LayersIcon },
  { label: "Sản phẩm", href: "/admin/dashboard/products", icon: CubeIcon },
  { label: "Đơn hàng", href: "/admin/dashboard/orders", icon: ReaderIcon },
  { label: "Pay", href: "/admin/dashboard/pay", icon: TokensIcon },
  { label: "Chat bot", href: "/admin/dashboard/chat", icon: ChatBubbleIcon },
  { label: "Người dùng", href: "/admin/dashboard/users", icon: PersonIcon },
  {
    label: "Nhật ký thao tác",
    href: "/admin/dashboard/activity-logs",
    icon: ActivityLogIcon,
  },
  { label: "Cài đặt", href: "/admin/dashboard/settings", icon: GearIcon },
];

const ACTIVE_BG = "rgba(22,163,74,0.10)";
const ACTIVE_TEXT = "#16a34a";
const INACTIVE_TEXT = "#4b5563";

export function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-0.5">
      {links.map(({ href, icon: Icon, label }) => {
        const isActive = pathname === href;

        return (
          <Link
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
            href={href}
            key={href}
            style={{
              backgroundColor: isActive ? ACTIVE_BG : "transparent",
              color: isActive ? ACTIVE_TEXT : INACTIVE_TEXT,
            }}
          >
            <Icon className="size-5 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
