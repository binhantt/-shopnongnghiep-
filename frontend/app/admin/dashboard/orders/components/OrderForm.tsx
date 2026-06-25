import type { Order } from "@/features/orders/types";
import {
  createCancelReasonAction,
  createDeliveryTrackingAction,
  createReturnReasonAction,
  createWarehouseExportAction,
  updateOrderStatusAction,
} from "../actions";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const INPUT_BORDER = "#d1d5db";
const TEXT_MUTED = "#9ca3af";
const INPUT_BG = "#ffffff";

export function OrderForm({ order }: Readonly<{ order: Order }>) {
  const firstItem = order.items?.[0];

  return (
    <div className="mt-4 grid gap-4">
      <section className="rounded-lg border bg-white p-3" style={{ borderColor: BORDER }}>
        <p className="text-sm font-semibold text-gray-700">Cập nhật trạng thái</p>
        <form action={updateOrderStatusAction} className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <input name="id" type="hidden" value={order.id} />
          <label className="block">
            <span className="text-xs font-semibold text-gray-400">Trạng thái</span>
            <select className="mt-1 h-10 w-full rounded-lg border bg-white border border-gray-200 px-3 text-sm text-gray-900 outline-none" defaultValue={order.status} name="status" style={{ borderColor: INPUT_BORDER }}>
              <option value="pending">Chờ xử lý</option>
              <option value="confirmed">Đã xác nhận</option>
              <option value="shipping">Đang giao</option>
              <option value="success">Hoàn thành</option>
              <option value="cancelled">Đã hủy</option>
              <option value="returned">Đã trả hàng</option>
            </select>
          </label>
          <TextField label="Ghi chú" name="reason" placeholder="Lý do hoặc ghi chú" />
          <SubmitButton label="Lưu" />
        </form>
      </section>

      <section className="rounded-lg border bg-white border border-gray-200 p-3" style={{ borderColor: BORDER }}>
        <p className="text-sm font-semibold text-gray-700">Giao hàng</p>
        <form action={createDeliveryTrackingAction} className="mt-3 grid gap-3 md:grid-cols-2">
          <input name="id" type="hidden" value={order.id} />
          <TextField label="Đơn vị vận chuyển" name="carrierName" placeholder="GHN, GHTK..." />
          <TextField label="Mã vận đơn" name="trackingCode" />
          <TextField label="Trạng thái giao hàng" name="deliveryStatus" placeholder="Đang giao" required />
          <TextField label="Ghi chú" name="note" />
          <div className="flex justify-end md:col-span-2">
            <SubmitButton label="Thêm vận chuyển" />
          </div>
        </form>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <form action={createCancelReasonAction} className="rounded-lg border bg-white border border-gray-200 p-3" style={{ borderColor: BORDER }}>
          <input name="id" type="hidden" value={order.id} />
          <input name="source" type="hidden" value="admin" />
          <p className="text-sm font-semibold text-gray-700">Hủy đơn</p>
          <TextField className="mt-3" label="Lý do hủy" name="reason" required />
          <div className="mt-3 flex justify-end">
            <SubmitButton label="Ghi nhận" tone="danger" />
          </div>
        </form>

        <form action={createReturnReasonAction} className="rounded-lg border bg-white border border-gray-200 p-3" style={{ borderColor: BORDER }}>
          <input name="id" type="hidden" value={order.id} />
          <input name="orderItemId" type="hidden" value={firstItem?.id ?? ""} />
          <p className="text-sm font-semibold text-gray-700">Trả hàng</p>
          <TextField className="mt-3" label="Lý do trả hàng" name="reason" required />
          <div className="mt-3 flex justify-end">
            <SubmitButton label="Ghi nhận" />
          </div>
        </form>
      </section>

      {firstItem?.productId ? (
        <section className="rounded-lg border bg-white border border-gray-200 p-3" style={{ borderColor: BORDER }}>
          <p className="text-sm font-semibold text-gray-700">Xuất kho</p>
          <form action={createWarehouseExportAction} className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)_auto]">
            <input name="id" type="hidden" value={order.id} />
            <input name="productId" type="hidden" value={firstItem.productId} />
            <TextField label="Lý do xuất kho" name="exportReason" placeholder="Giao đơn hàng" required />
            <TextField label="Số lượng" name="quantity" type="number" value={String(firstItem.quantity)} />
            <TextField label="Ghi chú" name="note" />
            <SubmitButton label="Xuất kho" />
          </form>
        </section>
      ) : null}
    </div>
  );
}

function TextField({
  className = "",
  label,
  name,
  placeholder,
  required,
  type = "text",
  value,
}: Readonly<{
  className?: string;
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
  value?: string;
}>) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs font-semibold text-gray-400">{label}</span>
      <input
        className="mt-1 h-10 w-full rounded-lg border bg-white border border-gray-200 px-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
        defaultValue={value}
        min={type === "number" ? 1 : undefined}
        name={name}
        placeholder={placeholder}
        required={required}
        style={{ borderColor: INPUT_BORDER }}
        type={type}
      />
    </label>
  );
}

function SubmitButton({ label, tone = "accent" }: Readonly<{ label: string; tone?: "accent" | "danger" }>) {
  return (
    <button
      className={`inline-flex h-10 min-w-24 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white ${
        tone === "danger" ? "bg-red-600 hover:bg-red-700" : ""
      }`}
      style={tone === "accent" ? { backgroundColor: "#16a34a" } : undefined}
    >
      {label}
    </button>
  );
}
