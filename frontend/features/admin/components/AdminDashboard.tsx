"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useAdminStore } from "../store";
import type { Product } from "@/features/products/types";

const navItems = ["Tổng quan", "Danh mục", "Sản phẩm", "Đơn hàng", "Người dùng"];

function getOrderStatusClass(status: string): string {
  if (status === "Hoan thanh") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (status === "Dang giao") {
    return "bg-sky-50 text-sky-700";
  }

  return "bg-amber-50 text-amber-700";
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("vi-VN", {
    currency: "VND",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(value);
}

function getPercent(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }

  return Math.max(6, Math.round((value / max) * 100));
}

function getProductCategoryName(
  product: Product,
  categoriesById: Map<string, string>,
): string {
  return product.categoryId
    ? categoriesById.get(product.categoryId) ?? "Khác"
    : "Khác";
}

export function AdminDashboard() {
  const {
    categories,
    isLoading,
    loadDashboard,
    message,
    orders,
    products,
    users,
  } = useAdminStore();
  const categoriesById = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );
  const revenue = orders.reduce(
    (sum, order) => sum + Number(order.totalAmount || 0),
    0,
  );
  const pendingOrders = orders.filter((order) =>
    ["pending", "new", "Cho xu ly", "Dang giao"].includes(order.status),
  );
  const lowStockProducts = products.filter((product) => product.stockQuantity <= 10);
  const stats = [
    {
      label: "Doanh thu",
      value: formatCurrency(revenue),
      note: `${orders.length} đơn hàng`,
      tone: "text-emerald-600",
    },
    {
      label: "Đơn mới",
      value: String(pendingOrders.length),
      note: "Cần kiểm tra",
      tone: "text-amber-600",
    },
    {
      label: "Sản phẩm đang bán",
      value: String(products.filter((product) => product.status === "active").length),
      note: `${lowStockProducts.length} sắp hết hàng`,
      tone: "text-lime-700",
    },
    {
      label: "Khách hàng",
      value: String(users.length),
      note: `${users.filter((user) => user.isActive).length} đang hoạt động`,
      tone: "text-sky-600",
    },
  ];
  const orderChart = Object.entries(
    orders.reduce<Record<string, number>>((map, order) => {
      map[order.status] = (map[order.status] ?? 0) + 1;
      return map;
    }, {}),
  );
  const userChart = [
    ["Hoạt động", users.filter((user) => user.isActive).length, "bg-emerald-500"],
    ["Không hoạt động", users.filter((user) => !user.isActive).length, "bg-zinc-300"],
    ["Google", users.filter((user) => user.provider === "google").length, "bg-sky-500"],
    ["Email", users.filter((user) => user.provider === "email").length, "bg-[var(--accent)]"],
  ] as const;
  const productChart = Object.entries(
    products.reduce<Record<string, number>>((map, product) => {
      const name = getProductCategoryName(product, categoriesById);
      map[name] = (map[name] ?? 0) + 1;
      return map;
    }, {}),
  ).slice(0, 6);
  const maxOrderCount = Math.max(...orderChart.map(([, value]) => value), 0);
  const maxProductCount = Math.max(...productChart.map(([, value]) => value), 0);
  const maxUserCount = Math.max(...userChart.map(([, value]) => value), 0);
  const recentOrders = orders.slice(0, 5);
  const tasks = [
    [
      "Kiểm tra đơn chờ",
      `${pendingOrders.length} đơn đang chờ xác nhận`,
      "Đơn hàng",
    ],
    [
      "Kiểm tra tồn kho thấp",
      `${lowStockProducts.length} sản phẩm gần hết hàng`,
      "Sản phẩm",
    ],
    [
      "Kiểm tra tài khoản",
      `${users.filter((user) => !user.isActive).length} người dùng chưa hoạt động`,
      "Người dùng",
    ],
  ];

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <main className="h-screen overflow-hidden bg-[var(--shop-bg)] text-zinc-950">
      <div className="mx-auto grid w-full max-w-[1440px] gap-0 lg:grid-cols-[280px_1fr]">
        <aside className="border-r border-[var(--shop-border)] bg-white px-4 py-5 lg:h-screen">
          <div className="flex items-center gap-3 px-2">
            <div className="grid size-11 place-items-center rounded-lg bg-[var(--accent)] text-lg font-bold text-white">
              GH
            </div>
            <div>
              <p className="text-lg font-semibold leading-5">GreenHarvest</p>
              <p className="text-xs text-zinc-500">Admin console</p>
            </div>
          </div>

          <nav className="mt-8 space-y-1 text-sm font-semibold text-zinc-600">
            {navItems.map((item) => (
              <a
                className={`block rounded-lg px-3 py-2.5 hover:bg-[var(--accent-soft)] hover:text-[var(--accent-dark)] ${
                  item === "Tổng quan" ? "bg-[var(--accent-soft)] text-[var(--accent-dark)]" : ""
                }`}
                href={`#${item.toLowerCase()}`}
                key={item}
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="mt-8 rounded-lg border border-[var(--shop-border)] bg-[var(--shop-bg)] p-4">
            <p className="text-sm font-semibold">Admin role</p>
            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Tài khoản admin quản lý danh mục, sản phẩm, đơn hàng và người dùng.
            </p>
          </div>
        </aside>

        <section className="min-w-0 lg:h-screen lg:overflow-y-auto">
          <header className="sticky top-0 z-10 border-b border-[var(--shop-border)] bg-white/95 backdrop-blur">
            <div className="flex flex-col gap-4 px-4 py-5 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase text-[var(--accent-dark)]">
                  Dashboard
                </p>
                <h1 className="mt-1 text-3xl font-semibold">Trung tâm điều khiển</h1>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  className="h-10 rounded-lg border border-[var(--shop-border)] px-4 py-2 text-center text-sm font-semibold text-zinc-700 hover:border-[var(--accent)] hover:text-[var(--accent-dark)]"
                  href="/"
                >
                  Xem website
                </Link>
                <Link
                  className="h-10 rounded-lg bg-zinc-950 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-zinc-800"
                  href="/admin/login"
                >
                  Đăng nhập admin
                </Link>
              </div>
            </div>
          </header>

          <div className="space-y-5 px-4 py-5 sm:px-6">
            <section
              className="grid gap-5 rounded-lg border border-[var(--shop-border)] bg-white p-5 xl:grid-cols-[1fr_320px]"
              id="overview"
            >
              <div>
                <p className="text-sm font-semibold uppercase text-[var(--accent-dark)]">
                  Vận hành cửa hàng
                </p>
                <h2 className="mt-2 max-w-3xl text-3xl font-semibold">
                  Quản lý nội dung storefront, danh mục sản phẩm, đơn hàng và người dùng trong một workspace tập trung.
                </h2>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <a
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-white"
                    href="#products"
                  >
                    Quản lý sản phẩm
                  </a>
                  <a
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--shop-border)] px-4 text-sm font-semibold text-zinc-700"
                    href="#orders"
                  >
                    Xem đơn hàng
                  </a>
                </div>
              </div>
              <div className="rounded-lg bg-zinc-950 p-5 text-white">
                <p className="text-sm text-white/60">Trạng thái backend</p>
                <p className="mt-2 text-2xl font-semibold">
                  {message ? "Cần đăng nhập" : isLoading ? "Đang tải API" : "API đã kết nối"}
                </p>
                <p className="mt-3 text-sm leading-6 text-white/70">
                  {message ||
                    "Người dùng, đơn hàng, sản phẩm và danh mục được tải từ các route backend."}
                </p>
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <article className="rounded-lg border border-[var(--shop-border)] bg-white p-5" key={stat.label}>
                  <p className="text-sm text-zinc-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
                  <p className={`mt-2 text-sm font-semibold ${stat.tone}`}>{stat.note}</p>
                </article>
              ))}
            </section>

            <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
              <div className="rounded-lg border border-[var(--shop-border)] bg-white p-5">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase text-[var(--accent-dark)]">
                      Phân tích
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold">Đơn hàng, người dùng và sản phẩm</h2>
                  </div>
                  <span className="text-sm text-zinc-500">Dữ liệu API trực tiếp</span>
                </div>

                <div className="space-y-5">
                  <div className="rounded-lg border border-[var(--shop-border)] p-4" id="orders">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-base font-semibold">Đơn hàng theo trạng thái</h3>
                      <span className="text-sm font-semibold text-emerald-600">
                        {orders.length} tổng
                      </span>
                    </div>
                    <div className="flex h-48 items-end gap-3">
                      {(orderChart.length ? orderChart : [["Chưa có dữ liệu", 0]]).map(([label, value]) => (
                        <div className="flex flex-1 flex-col items-center gap-2" key={label}>
                          <div
                            className="w-full rounded-t-lg bg-[var(--accent)]"
                            style={{ height: `${getPercent(Number(value), maxOrderCount) * 1.55}px` }}
                          />
                          <span className="text-xs font-medium text-zinc-500">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-[var(--shop-border)] p-4" id="users">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-semibold">Nhóm người dùng</h3>
                        <span className="text-sm text-zinc-500">{users.length} tổng</span>
                      </div>
                      <div className="space-y-4">
                        {userChart.map(([label, value, color]) => (
                          <div key={label}>
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="font-medium text-zinc-600">{label}</span>
                              <span className="font-semibold">{value}</span>
                            </div>
                            <div className="h-2 rounded-full bg-zinc-100">
                              <div className={`h-2 rounded-full ${color}`} style={{ width: `${getPercent(Number(value), maxUserCount)}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-lg border border-[var(--shop-border)] p-4" id="products">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-semibold">Danh mục sản phẩm</h3>
                        <span className="text-sm text-zinc-500">{products.length} tổng</span>
                      </div>
                      <div className="space-y-3">
                        {(productChart.length ? productChart : [["Chưa có dữ liệu", 0]]).map(([label, value]) => (
                          <div className="grid grid-cols-[88px_1fr_36px] items-center gap-3" key={label}>
                            <span className="text-sm font-medium text-zinc-600">{label}</span>
                            <div className="h-3 rounded-full bg-zinc-100">
                              <div
                                className="h-3 rounded-full bg-zinc-950"
                                style={{ width: `${getPercent(Number(value), maxProductCount)}%` }}
                              />
                            </div>
                            <span className="text-right text-sm font-semibold">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <aside className="space-y-5">
                <div className="rounded-lg border border-[var(--shop-border)] bg-white p-5">
                  <div className="mb-4">
                    <p className="text-sm font-semibold uppercase text-[var(--accent-dark)]">
                      Hàng đợi thao tác
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold">Cần chú ý</h2>
                  </div>
                  <div className="space-y-3">
                    {tasks.map(([title, description, tag]) => (
                      <article className="rounded-lg bg-zinc-50 p-4" key={title}>
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-sm font-semibold">{title}</h3>
                          <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-zinc-500">
                            {tag}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-zinc-500">{description}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </aside>
            </section>

            <section className="rounded-lg border border-[var(--shop-border)] bg-white p-5">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase text-[var(--accent-dark)]">
                    Đơn hàng
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold">Đơn hàng gần đây</h2>
                </div>
                <a className="text-sm font-semibold text-[var(--accent-dark)]" href="#orders">
                  Xem tất cả
                </a>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--shop-border)] text-zinc-500">
                      <th className="py-3 font-semibold">Đơn hàng</th>
                      <th className="py-3 font-semibold">Khách hàng</th>
                      <th className="py-3 font-semibold">Tổng</th>
                      <th className="py-3 font-semibold">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr className="border-b border-zinc-100 last:border-0" key={order.orderCode}>
                        <td className="py-3 font-semibold">{order.orderCode}</td>
                        <td className="py-3 text-zinc-600">{order.customerName ?? "Khách"}</td>
                        <td className="py-3 font-semibold">{formatCurrency(Number(order.totalAmount || 0))}</td>
                        <td className="py-3">
                          <span className={`rounded-md px-2 py-1 text-xs font-semibold ${getOrderStatusClass(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {recentOrders.length === 0 ? (
                      <tr>
                        <td className="py-4 text-sm text-zinc-500" colSpan={4}>
                          API chưa trả về đơn hàng.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
