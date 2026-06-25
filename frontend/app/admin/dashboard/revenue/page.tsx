import { BarChartIcon } from "@radix-ui/react-icons";
import { AdminMetricCard } from "@/features/admin/components/AdminMetricCard";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import { formatAdminMoney } from "@/features/admin/format";
import { ServerApiError, serverApiRequest } from "@/shared/api/server-api";
import type { RevenueByProduct, RevenueMonthly, RevenueSummary } from "@/features/reports/api";
import { RefreshButton } from "./RefreshButton";

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    return await serverApiRequest<T>(url);
  } catch (error) {
    if (error instanceof ServerApiError && (error.status === 403 || error.status === 404)) {
      return null;
    }
    throw error;
  }
}

function formatMonth(iso: string): string {
  const d = new Date(iso);
  return `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`;
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat("vi-VN").format(n);
}

export default async function RevenuePage() {
  const [monthly, products, summary] = await Promise.all([
    fetchJson<RevenueMonthly[]>("/reports/revenue/monthly"),
    fetchJson<RevenueByProduct[]>("/reports/revenue/products?limit=50"),
    fetchJson<RevenueSummary>("/reports/revenue/summary"),
  ]);

  const maxRevenue = Math.max(1, ...(monthly ?? []).map((m) => m.totalRevenue));
  const sortedProducts = products ?? [];

  return (
    <AdminTableShell subtitle="Báo cáo" title="Doanh thu">
      <div className="space-y-5">
        {/* ── 4 thẻ metric tổng quan ── */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <AdminMetricCard
            helper={`${formatNumber(summary?.totalOrdersAll ?? 0)} đơn hàng`}
            label="Tổng doanh thu"
            value={formatAdminMoney(String(summary?.totalRevenueAll ?? 0))}
          />
          <AdminMetricCard
            helper="Tất cả đơn thành công"
            label="Tổng đơn hàng"
            value={summary?.totalOrdersAll ?? 0}
          />
          <AdminMetricCard
            helper="Sản phẩm đã bán"
            label="Số lượng đã bán"
            value={formatNumber(summary?.totalItemsSold ?? 0)}
          />
          <AdminMetricCard
            helper="Mặt hàng có doanh thu"
            label="Sản phẩm đã bán"
            value={summary?.totalProductsSold ?? 0}
          />
        </section>

        {/* ── Refresh button ── */}
        <div className="flex justify-end">
          <RefreshButton />
        </div>

        {/* ── Biểu đồ doanh thu theo tháng ── */}
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-green-600">Theo tháng</p>
          <h2 className="mt-1 text-lg font-semibold text-gray-900">Doanh thu theo tháng</h2>
          <div className="mt-4 flex h-52 items-end gap-2 sm:gap-4">
            {(monthly ?? []).length === 0 && (
              <p className="text-sm text-gray-400 w-full text-center pt-16">Chưa có dữ liệu</p>
            )}
            {(monthly ?? []).map((m) => (
              <div key={m.month} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-gray-500">
                  {formatAdminMoney(String(m.totalRevenue))}
                </span>
                <div className="flex w-full flex-1 items-end rounded-md bg-green-50">
                  <div
                    className="w-full rounded-md bg-gradient-to-t from-green-500 to-green-400 transition-all"
                    style={{ height: `${Math.max(8, (m.totalRevenue / maxRevenue) * 100)}%` }}
                  />
                </div>
                <span className="truncate text-center text-[11px] font-semibold text-gray-500">
                  {formatMonth(m.month)}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Top sản phẩm ── */}
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-green-600">Bán chạy</p>
          <h2 className="mt-1 text-lg font-semibold text-gray-900">Top sản phẩm theo doanh thu</h2>
          <div className="mt-4 overflow-x-auto">
            {sortedProducts.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Chưa có dữ liệu</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold uppercase text-gray-500">
                    <th className="py-2 pr-4">#</th>
                    <th className="py-2 pr-4">Sản phẩm</th>
                    <th className="py-2 pr-4 text-right">SL đã bán</th>
                    <th className="py-2 pr-4 text-right">Đơn hàng</th>
                    <th className="py-2 pr-4 text-right">Doanh thu</th>
                    <th className="py-2 text-right">Tồn kho</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProducts.map((p, i) => (
                    <tr key={p.productId} className="border-b border-gray-100">
                      <td className="py-3 pr-4 font-semibold text-gray-400">{i + 1}</td>
                      <td className="py-3 pr-4 font-semibold text-gray-900">{p.productName}</td>
                      <td className="py-3 pr-4 text-right text-gray-700">{formatNumber(p.totalQuantitySold)}</td>
                      <td className="py-3 pr-4 text-right text-gray-700">{p.totalOrders}</td>
                      <td className="py-3 pr-4 text-right font-semibold text-green-600">
                        {formatAdminMoney(String(p.totalRevenue))}
                      </td>
                      <td className="py-3 text-right text-gray-500">{p.currentStock != null ? formatNumber(p.currentStock) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </AdminTableShell>
  );
}
