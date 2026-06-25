"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StorefrontFooter } from "@/features/navigation/components/StorefrontFooter";
import { StorefrontHeader } from "@/features/navigation/components/StorefrontHeader";
import { OrdersList } from "@/features/orders/components/OrdersList";
import { useOrdersStore } from "@/features/orders/store";
import { usePayStore } from "@/features/pay/store";
import { useProfileStore } from "../store";
import type { Profile } from "../types";
import { PasswordChangeForm } from "./PasswordChangeForm";
import { ProfileDetailsForm } from "./ProfileDetailsForm";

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

function getInitials(name?: string): string {
  if (!name) {
    return "GH";
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getCompletedProfileFields(profile: Profile): number {
  const values = [
    profile.fullName,
    profile.email,
    profile.attributes.phone,
    profile.attributes.shippingAddress,
    profile.attributes.ward,
    profile.attributes.district,
    profile.attributes.province,
  ];

  return values.filter((value) => Boolean(value?.trim())).length;
}

function getProfileFormKey(profile: Profile): string {
  return [
    profile.id,
    profile.email,
    profile.fullName,
    profile.attributes.phone,
    profile.attributes.shippingAddress,
    profile.attributes.ward,
    profile.attributes.district,
    profile.attributes.province,
  ].join("|");
}

function getAddress(profile: Profile | null): string {
  const parts = [
    profile?.attributes.shippingAddress,
    profile?.attributes.ward,
    profile?.attributes.district,
    profile?.attributes.province,
  ].filter(Boolean);

  return parts.length ? parts.join(", ") : "Chưa cập nhật địa chỉ";
}

export function ProfileScreen() {
  const { isLoading: profileLoading, loadProfile, message, profile } = useProfileStore();
  const { loadOrders, orders } = useOrdersStore();
  const { isLoading: payLoading, loadWallet, wallet } = usePayStore();
  const deliveredOrders = orders.filter((order) => order.status === "Hoan thanh").length;
  const shippingOrders = orders.filter((order) => order.status === "Dang giao").length;
  const completedFields = profile ? getCompletedProfileFields(profile) : 0;
  const completionPercent = Math.round((completedFields / 7) * 100);
  const latestTransactions =
    wallet?.transactions
      .filter((transaction) => transaction.provider !== "auto")
      .slice(0, 5) ?? [];

  useEffect(() => {
    void loadProfile();
    void loadOrders();
    void loadWallet();

    const hash = window.location.hash.replace("#", "");
    if (hash === "security" || hash === "orders") {
      setTab(hash);
    }
  }, [loadOrders, loadProfile, loadWallet]);

  const [tab, setTab] = useState<"profile" | "security" | "orders">(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      if (hash === "security" || hash === "orders") return hash;
    }
    return "profile";
  });

  function switchTab(next: "profile" | "security" | "orders") {
    setTab(next);
    window.history.replaceState(null, "", `#${next}`);
  }

  const [sidebarTab, setSidebarTab] = useState<"completion" | "address" | "txns">("completion");

  const tabs = [
    { key: "profile" as const, label: "Hồ sơ" },
    { key: "security" as const, label: "Bảo mật" },
    { key: "orders" as const, label: "Đơn hàng" },
  ];

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <StorefrontHeader />

      <section className="bg-gradient-to-b from-green-50/60 to-white border-b border-gray-200" id="home">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
          <div className="overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm">
            <div className="grid lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-5">
                    <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-green-500 to-green-700 text-2xl font-bold text-white shadow-md">
                      {getInitials(profile?.fullName)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-green-600">
                        Tài khoản mua hàng
                      </p>
                      <h1 className="mt-1.5 truncate text-2xl font-bold text-gray-900 sm:text-3xl">
                        {profile?.fullName ?? "Đang tải hồ sơ"}
                      </h1>
                      <p className="mt-1 truncate text-sm text-gray-500">
                        {profile?.email ?? "Đang tải email"}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex h-8 w-fit items-center rounded-full border border-green-200 bg-green-50 px-4 text-xs font-semibold text-green-700">
                    {profile?.isActive === false ? "Tài khoản cần kích hoạt" : "Tài khoản hoạt động"}
                  </span>
                </div>

                <div className="mt-8 grid divide-y divide-gray-200 rounded-xl bg-gray-50 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <Metric label="Tổng đơn" value={String(orders.length)} />
                  <Metric label="Đang giao" value={String(shippingOrders)} />
                  <Metric label="Hoàn thành" value={String(deliveredOrders)} />
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-600 to-green-800 p-6 sm:p-8 lg:flex lg:flex-col lg:justify-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-green-200">
                  Số dư Pay
                </p>
                <p className="mt-2 text-3xl font-bold text-white">
                  {wallet ? formatMoney(wallet.balance) : payLoading ? "Đang tải..." : formatMoney(0)}
                </p>
                <p className="mt-3 text-xs leading-5 text-green-200">
                  Nạp tiền bằng QR và đợi SePay xác nhận giao dịch thật.
                </p>
                <Link
                  className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-white/20 px-4 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/30"
                  href="/pay?returnTo=/profile%23home"
                >
                  Nạp tiền bằng QR
                </Link>
            </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-4">
          {/* Left sidebar tabs */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex border-b border-gray-200">
              {[
                { key: "completion", label: "Hồ sơ" },
                { key: "address", label: "Địa chỉ" },
                { key: "txns", label: "Nạp tiền" },
              ].map((t) => (
                <button
                  className={`flex-1 px-2 py-2.5 text-xs font-semibold transition-colors ${
                    sidebarTab === t.key
                      ? "border-b-2 border-green-600 text-green-600"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                  key={t.key}
                  onClick={() => setSidebarTab(t.key as typeof sidebarTab)}
                  type="button"
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Completion content */}
            {sidebarTab === "completion" ? (
              <div className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-2xl font-bold text-green-600">{completionPercent}%</span>
                  <p className="text-xs leading-5 text-gray-500">Hoàn thiện thông tin liên hệ và địa chỉ để đặt hàng nhanh hơn.</p>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-green-600 transition-all" style={{ width: `${completionPercent}%` }} />
                </div>
              </div>
            ) : null}

            {/* Address content */}
            {sidebarTab === "address" ? (
              <div className="p-4 space-y-3 text-sm">
                <div className="rounded-lg bg-gray-50 p-3">
                  <dt className="text-xs font-medium text-gray-500">Số điện thoại</dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">{profile?.attributes.phone || "Chưa cập nhật"}</dd>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <dt className="text-xs font-medium text-gray-500">Địa chỉ</dt>
                  <dd className="mt-0.5 leading-5 text-gray-900">{getAddress(profile ?? null)}</dd>
                </div>
              </div>
            ) : null}

            {/* Transactions content */}
            {sidebarTab === "txns" ? (
              <div className="divide-y divide-gray-100 p-4">
                {latestTransactions.length ? (
                  latestTransactions.map((transaction) => (
                    <div className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0" key={transaction.id}>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {transaction.description ?? "Nạp tiền vào ví"}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">{transaction.provider ?? "sepay"} - {transaction.status}</p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-green-600">+{formatMoney(transaction.amount)}</p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">Chưa có giao dịch nạp tiền nào.</p>
                )}
              </div>
            ) : null}
          </div>
        </aside>

        <section className="overflow-hidden rounded-lg bg-white border border-gray-200 shadow-sm">
          {/* Tab bar */}
          <div className="flex border-b border-gray-200">
            {tabs.map((t) => (
              <button
                className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors ${
                  tab === t.key
                    ? "border-b-2 border-green-600 text-green-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                key={t.key}
                onClick={() => switchTab(t.key)}
                type="button"
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {tab === "profile" ? (
            profile ? (
              <ProfileDetailsForm key={getProfileFormKey(profile)} profile={profile} />
            ) : (
              <div className="p-6 text-sm text-gray-500">
                {profileLoading ? "Đang tải thông tin..." : message || "Chưa có thông tin tài khoản"}
              </div>
            )
          ) : null}

          {tab === "security" ? (
            <div className="p-5">
              <div className="mb-5">
                <p className="text-sm font-semibold uppercase text-green-600">
                  Bảo mật
                </p>
                <h2 className="mt-1 text-2xl font-semibold">Đổi mật khẩu</h2>
                <p className="mt-2 text-sm text-gray-500">
                  Bảo vệ tài khoản mua hàng và thông tin giao nhận của bạn.
                </p>
              </div>
              <PasswordChangeForm />
            </div>
          ) : null}

          {tab === "orders" ? (
            <div id="orders">
              <OrdersList orders={orders} />
            </div>
          ) : null}
        </section>
      </section>

      <StorefrontFooter />
    </main>
  );
}

function Metric({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="px-5 py-4 text-center sm:first:rounded-l-xl sm:last:rounded-r-xl">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
