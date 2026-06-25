import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminSearchBox } from "@/features/admin/components/AdminSearchBox";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import { formatAdminMoney } from "@/features/admin/format";
import type { Order } from "@/features/orders/types";
import { serverApiRequest } from "@/shared/api/server-api";
import { UserModal } from "../users/components/UserModal";
import { OrderForm } from "./components/OrderForm";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const ROW_BORDER = "#e5e7eb";

type AdminOrdersPageProps = {
  searchParams?: Promise<{
    q?: string;
    status?: string;
  }>;
};

export default async function AdminOrdersPage({ searchParams }: Readonly<AdminOrdersPageProps>) {
  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams?.q?.trim() ?? "";
  const ordersPath = searchQuery
    ? `/orders?include=items,cancelReasons&limit=100&q=${encodeURIComponent(searchQuery)}`
    : "/orders?include=items,cancelReasons&limit=100";
  const orders = await serverApiRequest<Order[]>(ordersPath);
  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount), 0);
  const shippingCount = orders.filter((order) => ["shipping", "Dang giao"].includes(order.status)).length;

  return (
    <AdminTableShell subtitle="Vận hành" title="Đơn hàng">
      <div className="grid min-w-0 gap-5">
        <AdminFlash status={resolvedSearchParams?.status} />

        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto]" style={{ backgroundColor: CARD_BG }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Workspace đơn hàng
              </p>
              <h2 className="mt-1 text-2xl font-semibold">Quản lý đơn hàng</h2>
              <p className="mt-2 text-sm text-gray-500">
                Tìm kiếm, cập nhật trạng thái, ghi nhận giao hàng, hủy/trả hàng và xuất kho bằng API thật.
              </p>
            </div>
          </div>
          <div className="grid border-t sm:grid-cols-3" style={{ borderColor: BORDER }}>
            <OrderStat label="Tổng" value={String(orders.length)} />
            <OrderStat label="Đang giao" value={String(shippingCount)} />
            <OrderStat label="Doanh thu" value={formatAdminMoney(String(totalRevenue))} />
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="flex items-center justify-between gap-4 border-b p-5" style={{ borderColor: BORDER }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Quản lý
              </p>
              <h2 className="text-xl font-semibold">Danh sách đơn hàng</h2>
            </div>
            <AdminStatusBadge tone="accent">{orders.length} đơn hàng</AdminStatusBadge>
          </div>
          <div className="border-b p-5" style={{ borderColor: BORDER }}>
            <AdminSearchBox embedded initialQuery={searchQuery} key={searchQuery} placeholder="Tìm theo mã đơn hoặc tên khách..." />
          </div>
          <div className="min-w-0 overflow-x-auto px-5 pb-3">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: BORDER, color: TEXT_MUTED }}>
                  <th className="py-3 pr-3 font-semibold">Đơn hàng</th>
                  <th className="py-3 pr-3 font-semibold">Khách hàng</th>
                  <th className="py-3 pr-3 font-semibold">Điện thoại</th>
                  <th className="py-3 pr-3 font-semibold">Sản phẩm</th>
                  <th className="py-3 pr-3 font-semibold">Tổng</th>
                  <th className="py-3 pr-3 font-semibold">Trạng thái</th>
                  <th className="py-3 font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {orders.length > 0 ? (
                  orders.map((order) => <OrderRow key={order.id ?? order.orderCode} order={order} />)
                ) : (
                  <tr>
                    <td className="py-10 text-center text-sm font-medium text-gray-400" colSpan={7}>
                      {searchQuery ? "Không tìm thấy đơn hàng" : "Chưa có đơn hàng"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminTableShell>
  );
}

function OrderStat({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="border-b px-5 py-4 sm:border-r sm:last:border-r-0" style={{ borderColor: BORDER }}>
      <p className="text-xs font-semibold uppercase text-gray-400">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

function OrderRow({ order }: Readonly<{ order: Order }>) {
  const tone = getStatusTone(order.status);
  const customerCancel = order.cancelReasons?.find((r) => r.source === "customer");
  const adminCancel = order.cancelReasons?.find((r) => r.source === "admin");

  return (
    <tr className="border-b align-top last:border-0" style={{ borderColor: ROW_BORDER }}>
      <td className="py-4 pr-3">
        <p className="font-semibold">{order.orderCode}</p>
        <p className="text-xs text-gray-400">{order.id}</p>
        {order.status === "cancelled" && customerCancel ? (
          <p className="mt-2 rounded-md px-2 py-1 text-xs" style={{ backgroundColor: "rgba(251,191,36,0.15)", color: "#fbbf24" }}>
            Khách hủy: {customerCancel.reason}
          </p>
        ) : null}
        {order.status === "cancelled" && adminCancel && !customerCancel ? (
          <p className="mt-2 rounded-md bg-gray-50 px-2 py-1 text-xs text-gray-500">
            Admin hủy: {adminCancel.reason}
          </p>
        ) : null}
      </td>
      <td className="py-4 pr-3">
        <p className="font-semibold text-gray-700">{order.customerName ?? "Khách"}</p>
        <p className="text-xs text-gray-400">{order.customerEmail ?? "-"}</p>
      </td>
      <td className="py-4 pr-3 text-gray-400">{order.customerPhone ?? "-"}</td>
      <td className="py-4 pr-3 text-gray-400">{order.items?.length ?? 0}</td>
      <td className="py-4 pr-3 font-semibold">{formatAdminMoney(order.totalAmount)}</td>
      <td className="py-4 pr-3">
        <AdminStatusBadge tone={tone}>{order.status}</AdminStatusBadge>
      </td>
      <td className="py-4">
        {order.id ? (
          <UserModal
            subtitle="Thao tác đơn hàng"
            title={order.orderCode}
            triggerClassName="inline-flex h-9 min-w-20 items-center justify-center rounded-lg border px-3 text-xs font-semibold text-gray-700 hover:bg-gray-100"
            triggerLabel="Quản lý"
            triggerStyle={{ borderColor: BORDER }}
          >
            <OrderForm order={order} />
          </UserModal>
        ) : (
          <span className="text-xs text-zinc-400">-</span>
        )}
      </td>
    </tr>
  );
}

function getStatusTone(status: string): "accent" | "amber" | "neutral" | "success" {
  if (["success", "Hoan thanh"].includes(status)) {
    return "success";
  }

  if (["cancelled", "returned"].includes(status)) {
    return "neutral";
  }

  if (["shipping", "Dang giao"].includes(status)) {
    return "amber";
  }

  return "neutral";
}
