"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState } from "react";
import { useOrdersStore } from "../store";
import type { Order } from "../types";

const ORDERS_PER_PAGE = 5;

function getStatusClass(status: string): string {
  if (status === "Hoan thanh" || status === "success") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (status === "Dang giao" || status === "shipping") {
    return "bg-amber-100 text-amber-700";
  }

  if (status === "cancelled" || status === "returned") {
    return "bg-red-100 text-red-700";
  }

  return "bg-gray-100 text-gray-600";
}

function getPaymentStatus(order: Order): { label: string; isPaid: boolean } {
  if (order.paymentMethod === "wallet") {
    return { label: "Đã thanh toán", isPaid: true };
  }

  if (order.paymentMethod === "bank_transfer") {
    if (order.status === "success") {
      return { label: "Đã thanh toán", isPaid: true };
    }
    return { label: "Chưa thanh toán", isPaid: false };
  }

  // COD
  if (order.status === "success" || order.status === "Hoan thanh") {
    return { label: "Đã thanh toán (COD)", isPaid: true };
  }
  return { label: "Thanh toán khi nhận hàng", isPaid: false };
}

function formatMoney(value: number | string): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return String(value);
  }

  return new Intl.NumberFormat("vi-VN", {
    currency: "VND",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(amount);
}

function canCancel(order: Order): boolean {
  if (["pending", "confirmed", "new", "Cho xu ly"].includes(order.status)) {
    return true;
  }

  return order.paymentMethod === "wallet" && order.status === "success";
}

function canReturn(order: Order): boolean {
  if (order.status !== "Hoan thanh" || !order.orderSuccessAt) {
    return false;
  }

  const successAt = new Date(order.orderSuccessAt).getTime();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;

  return Date.now() - successAt <= thirtyDays;
}

function canEdit(order: Order): boolean {
  if ((order.customerEditCount ?? 0) > 0) {
    return false;
  }

  return ["pending", "confirmed", "new", "Cho xu ly"].includes(order.status);
}

export function OrdersList({ orders }: Readonly<{ orders: Order[] }>) {
  const router = useRouter();
  const { cancelOrder, isLoading, message, returnOrder, updateOrder } = useOrdersStore();
  const [activeAction, setActiveAction] = useState("");

  function submitReason(
    event: FormEvent<HTMLFormElement>,
    orderId: string | undefined,
    action: "cancel" | "return",
  ): void {
    event.preventDefault();

    if (!orderId) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const reason = String(formData.get("reason") ?? "").trim();

    if (!reason) {
      return;
    }

    setActiveAction("");

    if (action === "cancel") {
      void cancelOrder(orderId, reason);
      return;
    }

    void returnOrder(orderId, reason);
  }

  function submitEdit(event: FormEvent<HTMLFormElement>, order: Order): void {
    event.preventDefault();

    if (!order.id) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    void updateOrder(order.id, {
      shippingAddress: String(formData.get("shippingAddress") ?? "").trim(),
      items: order.items
        .filter((item) => item.id)
        .map((item) => ({
          id: item.id as string,
          quantity: Math.max(0, Math.trunc(Number(formData.get(`quantity:${item.id}`) ?? item.quantity))),
        })),
    }).then(() => setActiveAction(""));
  }

  function handlePay(order: Order): void {
    const params = new URLSearchParams({
      amount: order.totalAmount,
      orderCode: order.orderCode,
      returnTo: "/profile#orders",
    });
    router.push(`/pay?${params.toString()}`);
  }

  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(orders.length / ORDERS_PER_PAGE));
  const pagedOrders = orders.slice((page - 1) * ORDERS_PER_PAGE, page * ORDERS_PER_PAGE);

  return (
    <div className="border border-gray-200 bg-white">
      <div className="flex flex-col gap-3 bg-green-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase text-green-600">
            Đơn hàng
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-gray-900">Lịch sử mua hàng</h2>
          <p className="mt-2 text-sm text-gray-500">
            Theo dõi trạng thái và sản phẩm trong các đơn gần đây.
          </p>
        </div>
        <span className="inline-flex h-9 w-fit items-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-600 shadow-sm">
          {orders.length} đơn hàng
        </span>
      </div>

      {message ? (
        <p className="mx-5 mt-5 rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-600">
          {message}
        </p>
      ) : null}

      <div className="divide-y divide-gray-200 px-5">
        {orders.length === 0 ? (
          <div className="py-6 text-sm text-gray-500">
            Bạn chưa có đơn hàng nào. Khi đặt hàng thành công, lịch sử mua hàng sẽ hiển thị tại đây.
          </div>
        ) : null}

        {pagedOrders.map((order) => (
          <article className="py-5" key={order.orderCode}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{order.orderCode}</h3>
                  <span className={`rounded-md px-2 py-1 text-xs font-semibold ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                  <span className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    getPaymentStatus(order).isPaid
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}>
                    {getPaymentStatus(order).label}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-500">{order.shippingAddress}</p>
              </div>
              <p className="text-lg font-semibold text-green-600">
                {formatMoney(order.totalAmount)}
              </p>
            </div>

            <div className="mt-4 divide-y divide-gray-200 rounded-lg bg-gray-50">
              {order.items.map((item) => (
                <div className="flex items-center justify-between gap-3 p-3" key={item.productName}>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                    <p className="text-xs text-gray-500">Số lượng {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">{formatMoney(item.totalPrice)}</p>
                </div>
              ))}
            </div>

            {canEdit(order) || canCancel(order) || canReturn(order) || order.paymentMethod === "bank_transfer" && !getPaymentStatus(order).isPaid ? (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-200 pt-4">
                {canEdit(order) ? (
                  <button
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-green-50 px-4 text-sm font-semibold text-green-600 hover:bg-gray-100 disabled:opacity-60"
                    disabled={isLoading}
                    onClick={() => setActiveAction(`${order.id}:edit`)}
                    type="button"
                  >
                    Sửa đơn
                  </button>
                ) : null}
                {canCancel(order) ? (
                  <button
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
                    disabled={isLoading}
                    onClick={() => setActiveAction(`${order.id}:cancel`)}
                    type="button"
                  >
                    Hủy đơn
                  </button>
                ) : null}
                {canReturn(order) ? (
                  <button
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-600 hover:bg-emerald-100 disabled:opacity-60"
                    disabled={isLoading}
                    onClick={() => setActiveAction(`${order.id}:return`)}
                    type="button"
                  >
                    Trả hàng
                  </button>
                ) : null}
                {order.paymentMethod === "bank_transfer" && !getPaymentStatus(order).isPaid ? (
                  <button
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                    onClick={() => handlePay(order)}
                    type="button"
                  >
                    Thanh toán
                  </button>
                ) : null}
              </div>
            ) : null}

            {activeAction === `${order.id}:edit` ? (
              <EditOrderForm
                isLoading={isLoading}
                onCancel={() => setActiveAction("")}
                onSubmit={(event) => submitEdit(event, order)}
                order={order}
              />
            ) : null}

            {activeAction === `${order.id}:cancel` ? (
              <ReasonForm
                actionLabel="Gửi lý do hủy"
                helper="Đơn hàng sẽ được chuyển sang trạng thái đã hủy sau khi gửi lý do."
                isLoading={isLoading}
                onCancel={() => setActiveAction("")}
                onSubmit={(event) => submitReason(event, order.id, "cancel")}
                placeholder="Nhập lý do hủy đơn..."
              />
            ) : null}

            {activeAction === `${order.id}:return` ? (
              <ReasonForm
                actionLabel="Gửi yêu cầu trả hàng"
                helper="Chỉ áp dụng trong 30 ngày sau khi giao thành công."
                isLoading={isLoading}
                onCancel={() => setActiveAction("")}
                onSubmit={(event) => submitReason(event, order.id, "return")}
                placeholder="Nhập lý do trả hàng/hoàn hàng..."
              />
            ) : null}
          </article>
        ))}
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4">
          <p className="text-sm text-gray-500">
            Trang {page} / {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              className="inline-flex h-9 items-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              type="button"
            >
              Trước
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold ${
                  p === page
                    ? "bg-green-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
                key={p}
                onClick={() => setPage(p)}
                type="button"
              >
                {p}
              </button>
            ))}
            <button
              className="inline-flex h-9 items-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              type="button"
            >
              Sau
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function EditOrderForm({
  isLoading,
  onCancel,
  onSubmit,
  order,
}: Readonly<{
  isLoading: boolean;
  onCancel(): void;
  onSubmit(event: FormEvent<HTMLFormElement>): void;
  order: Order;
}>) {
  return (
    <form className="mt-4 rounded-lg bg-gray-50 p-3" onSubmit={onSubmit}>
      <label>
        <span className="text-sm font-semibold text-gray-600">Địa chỉ giao hàng</span>
        <textarea
          className="mt-2 h-20 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none ring-1 ring-transparent focus:ring-2 focus:ring-green-600"
          defaultValue={order.shippingAddress}
          name="shippingAddress"
          required
        />
      </label>

      <div className="mt-4 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
        {order.items.map((item) => (
          <label className="grid gap-3 p-3 sm:grid-cols-[minmax(0,1fr)_120px] sm:items-center" key={item.id ?? item.productName}>
            <span>
              <span className="block text-sm font-semibold text-gray-900">{item.productName}</span>
              <span className="mt-1 block text-xs text-gray-500">Nhập 0 để bỏ sản phẩm khỏi đơn</span>
            </span>
            <input
              className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-transparent focus:border-green-600 focus:ring-2 focus:ring-green-600"
              defaultValue={item.quantity}
              min={0}
              name={`quantity:${item.id}`}
              type="number"
            />
          </label>
        ))}
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Đơn hàng chỉ được sửa 1 lần và chỉ sửa trước khi shop giao hàng.
      </p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 shadow-sm"
          onClick={onCancel}
          type="button"
        >
          Đóng
        </button>
        <button
          className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white disabled:opacity-60"
          disabled={isLoading}
        >
          Lưu đơn hàng
        </button>
      </div>
    </form>
  );
}

function ReasonForm({
  actionLabel,
  helper,
  isLoading,
  onCancel,
  onSubmit,
  placeholder,
}: Readonly<{
  actionLabel: string;
  helper: string;
  isLoading: boolean;
  onCancel(): void;
  onSubmit(event: FormEvent<HTMLFormElement>): void;
  placeholder: string;
}>) {
  return (
    <form className="mt-4 rounded-lg bg-gray-50 p-3" onSubmit={onSubmit}>
      <label>
        <span className="text-sm font-semibold text-gray-600">Lý do</span>
        <textarea
          className="mt-2 h-20 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none ring-1 ring-transparent focus:ring-2 focus:ring-green-600"
          name="reason"
          placeholder={placeholder}
          required
        />
      </label>
      <p className="mt-2 text-xs text-gray-500">{helper}</p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 shadow-sm"
          onClick={onCancel}
          type="button"
        >
          Đóng
        </button>
        <button
          className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white disabled:opacity-60"
          disabled={isLoading}
        >
          {actionLabel}
        </button>
      </div>
    </form>
  );
}
