"use client";

import { useState, useMemo } from "react";
import type { AdminRole } from "@/features/admin/types";
import { createRoleAction } from "../actions";

interface AbacPolicy {
  id: string;
  code: string;
  effect: "allow" | "deny";
  action: string;
  resource: string;
  condition: Record<string, unknown>;
}

const BORDER = "#e5e7eb";
const TEXT_MUTED = "#9ca3af";

const policyLabels: Record<string, string> = {
  admin_users_all: "Quản lý người dùng",
  customer_users_read: "Xem người dùng",
  admin_products_all: "Quản lý sản phẩm",
  customer_products_read: "Xem sản phẩm",
  admin_orders_all: "Quản lý đơn hàng",
  customer_orders_create: "Tạo đơn hàng",
  admin_cart_all: "Quản lý giỏ hàng",
  customer_cart_read: "Xem giỏ hàng",
  customer_cart_update: "Cập nhật giỏ hàng",
  customer_cart_create: "Tạo giỏ hàng",
  admin_categories_all: "Quản lý danh mục",
  customer_categories_read: "Xem danh mục",
  admin_notifications_all: "Quản lý thông báo",
  customer_notifications_read: "Xem thông báo",
  customer_notifications_update: "Cập nhật thông báo",
  admin_pay_all: "Quản lý thanh toán",
  customer_pay_read: "Xem thanh toán",
  customer_pay_update: "Cập nhật thanh toán",
  admin_storefront_all: "Quản lý storefront",
  admin_activity_logs_all: "Xem nhật ký",
  admin_user_profile_all: "Quản lý hồ sơ",
  customer_user_profile_update: "Cập nhật hồ sơ",
};

const resourceLabels: Record<string, string> = {
  activity_logs: "Nhật ký",
  cart: "Giỏ hàng",
  categories: "Danh mục",
  notifications: "Thông báo",
  orders: "Đơn hàng",
  pay: "Thanh toán",
  products: "Sản phẩm",
  storefront: "Storefront",
  user_profile: "Hồ sơ",
  users: "Người dùng",
};

function getPolicyLabel(policy: AbacPolicy): string {
  return policyLabels[policy.code] ?? `${policy.action} ${policy.resource}`;
}

export function RoleCreateForm({
  policies,
  roles: _roles,
}: Readonly<{
  policies: AbacPolicy[];
  roles: AdminRole[];
}>) {
  const [search, setSearch] = useState("");

  const grouped = useMemo(() => {
    const filtered = search
      ? policies.filter(
          (p) =>
            getPolicyLabel(p).toLowerCase().includes(search.toLowerCase()) ||
            p.resource.toLowerCase().includes(search.toLowerCase()) ||
            p.action.toLowerCase().includes(search.toLowerCase()),
        )
      : policies;

    const map = new Map<string, AbacPolicy[]>();
    for (const policy of filtered) {
      const key = policy.resource;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(policy);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [policies, search]);

  return (
    <form action={createRoleAction} className="mt-3 grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>
            Tên chức vụ
          </span>
          <input
            className="mt-1 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none text-gray-900 placeholder:text-gray-400"
            name="name"
            placeholder="Ví dụ: Nhân viên kho"
            required
            style={{ borderColor: "#e5e7eb" }}
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>
            Mã chức vụ
          </span>
          <input
            className="mt-1 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none text-gray-900 placeholder:text-gray-400"
            name="code"
            placeholder="vi-du: nhan-vien-kho"
            required
            style={{ borderColor: "#e5e7eb" }}
          />
        </label>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>
            Phân quyền
          </p>
          <span className="text-xs" style={{ color: TEXT_MUTED }}>
            {policies.length} quyền
          </span>
        </div>

        <input
          className="mb-3 h-9 w-full rounded-lg border bg-white px-3 text-sm outline-none text-gray-900 placeholder:text-gray-400"
          placeholder="Tìm quyền..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ borderColor: "#e5e7eb" }}
        />

        <div
          className="max-h-64 space-y-3 overflow-y-auto rounded-lg border p-3"
          style={{ backgroundColor: "#ffffff", borderColor: "#e5e7eb" }}
        >
          {grouped.length === 0 ? (
            <p className="py-4 text-center text-sm" style={{ color: TEXT_MUTED }}>
              Không tìm thấy quyền phù hợp
            </p>
          ) : (
            grouped.map(([resource, items]) => (
              <div key={resource}>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-green-600">
                  {resourceLabels[resource] ?? resource}
                </p>
                <div className="grid gap-1">
                  {items.map((policy) => (
                    <label
                      key={policy.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-gray-50 bg-white border border-gray-100"
                    >
                      <input
                        name="policyIds"
                        type="checkbox"
                        value={policy.id}
                        className="size-4 accent-green-600"
                      />
                      <span>
                        <span className="font-medium text-gray-700">
                          {getPolicyLabel(policy)}
                        </span>
                        <span className="ml-2 text-xs" style={{ color: TEXT_MUTED }}>
                          {policy.action} {policy.resource}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex justify-end border-t pt-3" style={{ borderColor: BORDER }}>
        <button
          className="inline-flex h-10 min-w-28 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white hover:bg-green-700"
          type="submit"
        >
          Tạo chức vụ
        </button>
      </div>
    </form>
  );
}
