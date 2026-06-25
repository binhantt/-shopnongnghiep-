import { AdminMetricCard } from "@/features/admin/components/AdminMetricCard";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import { formatAdminMoney } from "@/features/admin/format";
import type { AdminUser } from "@/features/admin/types";
import type { Category } from "@/features/categories/types";
import type { Order } from "@/features/orders/types";
import type { Product } from "@/features/products/types";
import { ServerApiError, serverApiRequest } from "@/shared/api/server-api";
import type { ReactNode } from "react";

async function serverApiList<T>(path: string): Promise<T[]> {
  try {
    return await serverApiRequest<T[]>(path);
  } catch (error) {
    if (error instanceof ServerApiError && [403, 404].includes(error.status)) {
      return [];
    }
    throw error;
  }
}

function priceRows(products: Product[]) {
  const rows = [
    { label: "< 200k", max: 200000, min: 0, value: 0 },
    { label: "200k-400k", max: 400000, min: 200000, value: 0 },
    { label: "400k-700k", max: 700000, min: 400000, value: 0 },
    { label: "> 700k", max: Infinity, min: 700000, value: 0 },
  ];
  for (const product of products) {
    const price = Number(product.price || 0);
    const row = rows.find((item) => price >= item.min && price < item.max);
    if (row) row.value += 1;
  }
  return rows.map(({ label, value }) => ({ label, value }));
}

function Panel({
  children,
  title,
  eyebrow,
}: Readonly<{
  children: ReactNode;
  eyebrow: string;
  title: string;
}>) {
  return (
    <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-green-600">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-lg font-semibold text-gray-900">{title}</h2>
      <div className="mt-4 min-w-0">{children}</div>
    </section>
  );
}

function DonutChart({
  center,
  rows,
}: Readonly<{
  center: string;
  rows: { color: string; label: string; value: number }[];
}>) {
  const total = Math.max(1, rows.reduce((sum, row) => sum + row.value, 0));
  const gradient = rows
    .reduce(
      (state, row) => {
        const end = state.start + (row.value / total) * 100;
        return {
          segments: [...state.segments, `${row.color} ${state.start}% ${end}%`],
          start: end,
        };
      },
      { segments: [] as string[], start: 0 },
    )
    .segments.join(", ");

  return (
    <div className="grid gap-4 sm:grid-cols-[140px_1fr] sm:items-center">
      <div
        className="grid aspect-square w-32 place-items-center rounded-full"
        style={{
          background: `conic-gradient(${gradient || "rgba(0,0,0,0.1) 0% 100%"})`,
        }}
      >
        <div className="grid size-20 place-items-center rounded-full bg-white text-xl font-semibold text-gray-900">
          {center}
        </div>
      </div>
      <div className="space-y-2">
        {rows.map((row) => (
          <div className="flex items-center justify-between gap-3 text-sm" key={row.label}>
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
              <span className="truncate font-semibold text-gray-700">{row.label}</span>
            </span>
            <span className="text-gray-500">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function VerticalChart({
  rows,
}: Readonly<{
  rows: { label: string; value: number }[];
}>) {
  const max = Math.max(1, ...rows.map((row) => row.value));

  return (
    <div className="flex h-44 items-end gap-3">
      {rows.map((row) => (
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2" key={row.label}>
          <div className="flex h-32 w-full items-end rounded-md bg-green-50">
            <div
              className="w-full rounded-md bg-green-500 transition-all"
              style={{
                height: `${Math.max(10, (row.value / max) * 100)}%`,
              }}
            />
          </div>
          <span className="w-full truncate text-center text-xs font-semibold text-gray-500">
            {row.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default async function AdminDashboardPage() {
  const [categories, orders, products, users] = await Promise.all([
    serverApiList<Category>("/categories?limit=100"),
    serverApiList<Order>("/orders?include=items&limit=100"),
    serverApiList<Product>("/products?include=images&limit=100"),
    serverApiList<AdminUser>("/users?limit=100"),
  ]);

  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  const activeProducts = products.filter((product) => product.status === "active").length;
  const activeUsers = users.filter((user) => user.isActive).length;
  const lowStockCount = products.filter((product) => product.stockQuantity <= 10).length;
  const productValue = products.reduce((sum, product) => sum + Number(product.price || 0) * product.stockQuantity, 0);

  return (
    <AdminTableShell subtitle="Tổng quan" title="Dashboard admin">
      <div className="grid min-w-0 gap-5">
        <section className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <AdminMetricCard helper={`${orders.length} đơn hàng`} label="Doanh thu" value={formatAdminMoney(String(totalRevenue))} />
          <AdminMetricCard helper={`${activeProducts} sản phẩm đang bán`} label="Sản phẩm" value={products.length} />
          <AdminMetricCard helper={`${activeUsers} tài khoản hoạt động`} label="Người dùng" value={users.length} />
          <AdminMetricCard helper={`${lowStockCount} cần nhập thêm`} label="Giá trị tồn kho" value={formatAdminMoney(String(productValue))} />
        </section>

        <section className="grid min-w-0 gap-5 xl:grid-cols-2">
          <Panel eyebrow="Tổng quan" title="Sức khỏe cửa hàng">
            <DonutChart
              center={`${products.length}`}
              rows={[
                { color: "#bbf7d0", label: "Sản phẩm", value: products.length },
                { color: "#06b6d4", label: "Danh mục", value: categories.length },
                { color: "#8b5cf6", label: "Người dùng", value: users.length },
              ]}
            />
          </Panel>
          <Panel eyebrow="Doanh thu" title="Nhóm giá">
            <VerticalChart rows={priceRows(products)} />
          </Panel>
        </section>
      </div>
    </AdminTableShell>
  );
}
