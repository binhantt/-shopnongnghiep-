"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect } from "react";
import { StorefrontFooter } from "@/features/navigation/components/StorefrontFooter";
import { StorefrontHeader } from "@/features/navigation/components/StorefrontHeader";
import { usePayStore } from "@/features/pay/store";
import { useProfileStore } from "@/features/profile/store";
import { getAssetUrl } from "@/shared/api/asset-url";
import { useCartStore } from "../store";
import type { CheckoutInput } from "../types";

function formatPrice(value: string): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return value;
  }

  return new Intl.NumberFormat("vi-VN", {
    currency: "VND",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(amount);
}

function normalizeAddressPart(value?: string): string {
  return (value ?? "").trim();
}

function getFullShippingAddress(profile: ReturnType<typeof useProfileStore.getState>["profile"]): string {
  if (!profile) {
    return "";
  }

  const parts = [
    profile.attributes.shippingAddress,
    profile.attributes.ward,
    profile.attributes.district,
    profile.attributes.province,
  ]
    .map(normalizeAddressPart)
    .filter(Boolean);

  return Array.from(new Set(parts)).join(", ");
}

export function CartScreen() {
  const router = useRouter();
  const { cart, checkout, deleteItem, isLoading, loadCart, message, status, updateItem } = useCartStore();
  const { loadWallet, wallet } = usePayStore();
  const { loadProfile, profile } = useProfileStore();
  const profileShippingAddress = getFullShippingAddress(profile);

  useEffect(() => {
    void loadCart();
    void loadWallet();
    void loadProfile();
  }, [loadCart, loadProfile, loadWallet]);

  function handleCheckout(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const input: CheckoutInput = {
      customerEmail: String(formData.get("customerEmail") ?? "").trim() || undefined,
      customerName: String(formData.get("customerName") ?? "").trim(),
      customerPhone: String(formData.get("customerPhone") ?? "").trim(),
      paymentMethod: getPaymentMethod(formData.get("paymentMethod")),
      shippingAddress: String(formData.get("shippingAddress") ?? "").trim(),
    };

    void checkout(input).then((order) => {
      if (!order) {
        return;
      }

      if (input.paymentMethod === "bank_transfer") {
        const params = new URLSearchParams({
          amount: order.totalAmount,
          orderCode: order.orderCode,
          returnTo: "/profile#orders",
        });

        router.push(`/pay?${params.toString()}`);
        return;
      }

      router.push("/profile#orders");
    });
  }

  return (
    <main className="min-h-screen bg-white text-gray-900 dark:bg-[var(--shop-surface)] dark:text-[var(--shop-text)]">
      <StorefrontHeader />

      <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase text-green-600">Giỏ hàng</p>
              <h1 className="mt-1 text-2xl font-semibold text-gray-900 dark:text-[var(--shop-text)]">Sản phẩm của bạn</h1>
            </div>
            <Link className="text-sm font-semibold text-green-600" href="/#products">
              Mua tiếp
            </Link>
          </div>

          {message ? <p className="mt-4 rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white">{message}</p> : null}

          <div className="mt-5 grid gap-3">
            {status === "unauthorized" ? (
              <div className="rounded-lg bg-gray-50 p-5 text-sm text-gray-500 dark:bg-[var(--shop-bg)] dark:text-[var(--shop-muted)]">
                Bạn cần đăng nhập để xem giỏ hàng.
                <Link className="ml-2 font-semibold text-green-600" href="/login">
                  Đăng nhập
                </Link>
              </div>
            ) : status === "forbidden" ? (
              <div className="rounded-lg bg-gray-50 p-5 text-sm text-gray-500 dark:bg-[var(--shop-bg)] dark:text-[var(--shop-muted)]">
                Tài khoản hiện tại chưa có quyền sử dụng giỏ hàng. Vui lòng đăng nhập bằng tài khoản khách hàng.
              </div>
            ) : cart.items.length === 0 ? (
              <div className="rounded-lg bg-gray-100 p-5 text-sm text-gray-500 dark:bg-[var(--shop-bg)] dark:text-[var(--shop-muted)]">Giỏ hàng đang trống.</div>
            ) : (
              cart.items.map((item) => (
                <article className="grid gap-3 rounded-lg border border-gray-200 p-3 sm:grid-cols-[88px_minmax(0,1fr)_auto] dark:border-[var(--shop-border)]" key={item.id}>
                  <div
                    aria-label={item.productName}
                    className="aspect-square rounded-lg bg-gray-100 bg-cover bg-center dark:bg-[var(--shop-bg)]"
                    role="img"
                    style={{ backgroundImage: item.imageUrl ? `url(${getAssetUrl(item.imageUrl)})` : undefined }}
                  />
                  <div className="min-w-0">
                    <h2 className="font-semibold text-gray-900 dark:text-[var(--shop-text)]">{item.productName}</h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-[var(--shop-muted)]">{formatPrice(item.unitPrice)}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        className="grid size-8 place-items-center rounded-lg border border-gray-200 text-sm font-semibold text-gray-900 dark:border-[var(--shop-border)] dark:text-[var(--shop-text)]"
                        disabled={item.quantity <= 1 || isLoading}
                        onClick={() => void updateItem(item.id, item.quantity - 1)}
                        type="button"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-gray-900 dark:text-[var(--shop-text)]">{item.quantity}</span>
                      <button
                        className="grid size-8 place-items-center rounded-lg border border-gray-200 text-sm font-semibold text-gray-900 dark:border-[var(--shop-border)] dark:text-[var(--shop-text)]"
                        disabled={isLoading}
                        onClick={() => void updateItem(item.id, item.quantity + 1)}
                        type="button"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex items-start justify-between gap-4 sm:block sm:text-right">
                    <p className="font-semibold text-green-600">{formatPrice(item.totalPrice)}</p>
                    <button
                      className="mt-0 rounded-lg bg-red-900/30 px-3 py-2 text-sm font-semibold text-red-400 sm:mt-3"
                      disabled={isLoading}
                      onClick={() => void deleteItem(item.id)}
                      type="button"
                    >
                      Xóa
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        <aside className="self-start space-y-5">
          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
            <p className="text-sm font-semibold uppercase text-green-600">Đặt hàng</p>
            <h2 className="mt-1 text-2xl font-semibold text-gray-900 dark:text-[var(--shop-text)]">{formatPrice(cart.totalAmount)}</h2>
            <form className="mt-5 grid gap-3" onSubmit={handleCheckout}>
              <Field label="Họ tên" name="customerName" required value={profile?.fullName ?? ""} />
              <Field label="Số điện thoại" name="customerPhone" required value={profile?.attributes.phone ?? ""} />
              <Field label="Email" name="customerEmail" type="email" value={profile?.email ?? ""} />
              <TextArea label="Địa chỉ giao hàng" name="shippingAddress" required value={profileShippingAddress} />
              <div>
                <p className="text-xs font-semibold text-gray-600 dark:text-[var(--shop-muted)]">Phương thức thanh toán</p>
                <div className="mt-2 grid gap-2">
                  <PaymentMethodOption
                    defaultChecked
                    description="Tạo QR chuyển khoản qua ngân hàng, SePay xác nhận tự động."
                    label="Chuyển khoản ngân hàng"
                    name="paymentMethod"
                    value="bank_transfer"
                  />
                  <PaymentMethodOption
                    description={`Dùng số dư hiện có trong ví${wallet ? ` (${formatPrice(wallet.balance)})` : ""}.`}
                    label="Số dư ví"
                    name="paymentMethod"
                    value="wallet"
                  />
                  <PaymentMethodOption
                    description="Thanh toán bằng tiền mặt khi nhận hàng."
                    label="Thanh toán khi nhận hàng"
                    name="paymentMethod"
                    value="cod"
                  />
                </div>
              </div>
              <button
                className="mt-2 h-11 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-[var(--shop-bg)]"
                disabled={isLoading || cart.items.length === 0}
              >
                Đặt hàng
              </button>
            </form>
          </section>
        </aside>
      </section>

      <StorefrontFooter />
    </main>
  );
}

function getPaymentMethod(value: FormDataEntryValue | null): CheckoutInput["paymentMethod"] {
  if (value === "wallet" || value === "cod" || value === "bank_transfer") {
    return value;
  }

  return "bank_transfer";
}

function PaymentMethodOption({
  defaultChecked,
  description,
  label,
  name,
  value,
}: Readonly<{
  defaultChecked?: boolean;
  description: string;
  label: string;
  name: string;
  value: CheckoutInput["paymentMethod"];
}>) {
  return (
    <label className="grid cursor-pointer grid-cols-[18px_minmax(0,1fr)] gap-3 rounded-lg border border-gray-200 bg-white p-3 text-sm hover:border-green-600 dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
      <input
        className="mt-1 accent-green-600"
        defaultChecked={defaultChecked}
        name={name}
        type="radio"
        value={value}
      />
      <span>
        <span className="block font-semibold text-gray-900 dark:text-[var(--shop-text)]">{label}</span>
        <span className="mt-1 block text-xs leading-5 text-gray-500 dark:text-[var(--shop-muted)]">{description}</span>
      </span>
    </label>
  );
}

function Field({
  label,
  name,
  required,
  type = "text",
  value,
}: Readonly<{
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  value?: string;
}>) {
  return (
    <label>
      <span className="text-xs font-semibold text-gray-600 dark:text-[var(--shop-muted)]">{label}</span>
      <input
        className="mt-1 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)] dark:text-[var(--shop-text)]"
        defaultValue={value}
        name={name}
        required={required}
        type={type}
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  required,
  value,
}: Readonly<{
  label: string;
  name: string;
  required?: boolean;
  value?: string;
}>) {
  return (
    <label>
      <span className="text-xs font-semibold text-gray-600 dark:text-[var(--shop-muted)]">{label}</span>
      <textarea
        className="mt-1 h-20 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)] dark:text-[var(--shop-text)]"
        defaultValue={value}
        name={name}
        required={required}
      />
    </label>
  );
}
