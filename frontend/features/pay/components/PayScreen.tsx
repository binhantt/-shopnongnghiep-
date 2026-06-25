"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { StorefrontFooter } from "@/features/navigation/components/StorefrontFooter";
import { StorefrontHeader } from "@/features/navigation/components/StorefrontHeader";
import { payApi } from "../api";
import { usePayStore } from "../store";
import type { PaymentGatewayCheckout, PayTopupIntent, PayTransaction } from "../types";
import { PayQrTopup } from "./PayQrTopup";
import { SePayGatewayCheckout } from "./SePayGatewayCheckout";

const WAITING_BANK_MESSAGE = "\u0110ang \u0111\u1ee3i ng\u00e2n h\u00e0ng x\u00e1c nh\u1eadn giao d\u1ecbch";

export function PayScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loadWallet, message, reconcile, wallet } = usePayStore();
  const initialAmount = getInitialAmount(searchParams.get("amount"));
  const [amount, setAmount] = useState(initialAmount);
  const orderCode = searchParams.get("orderCode")?.trim() ?? "";
  const returnTo = searchParams.get("returnTo") ?? "/profile#home";
  const paymentContent = orderCode || `NAP ${wallet?.paymentCode ?? "PAYDANGTAI0000"}`;
  const isOrderPayment = Boolean(orderCode);
  const [gatewayCheckout, setGatewayCheckout] = useState<PaymentGatewayCheckout | null>(null);
  const [gatewayMessage, setGatewayMessage] = useState("");
  const [topupIntent, setTopupIntent] = useState<PayTopupIntent | null>(null);
  const isCheckingRef = useRef(false);
  const checkedPayTokenRef = useRef("");

  useEffect(() => {
    void loadWallet();
  }, [loadWallet]);

  useEffect(() => {
    if (!orderCode) {
      return;
    }

    void payApi
      .createGatewayCheckout({
        orderCode,
        paymentMethod: "BANK_TRANSFER",
        returnUrl: `${window.location.origin}${returnTo}`,
      })
      .then((checkout) => {
        setGatewayCheckout(checkout);
        setGatewayMessage("");
      })
      .catch((error) => {
        setGatewayMessage(
          error instanceof Error
            ? error.message
            : "Không tạo được cổng thanh toán SePay",
        );
      });
  }, [orderCode, returnTo]);

  useEffect(() => {
    if (isOrderPayment || !topupIntent?.payToken || !wallet?.paymentCode) {
      return;
    }

    async function checkTransactionOnce(): Promise<void> {
      if (!topupIntent?.payToken || isCheckingRef.current) {
        return;
      }

      if (checkedPayTokenRef.current === topupIntent.payToken) {
        return;
      }

      checkedPayTokenRef.current = topupIntent.payToken;
      isCheckingRef.current = true;
      const matched = await reconcile({
        amount,
        paymentContent,
        payToken: topupIntent.payToken,
      });
      isCheckingRef.current = false;

      if (matched) {
        window.setTimeout(() => router.push(returnTo), 900);
      }
    }

    void checkTransactionOnce();
  }, [
    amount,
    isOrderPayment,
    paymentContent,
    reconcile,
    returnTo,
    router,
    topupIntent?.payToken,
    wallet?.paymentCode,
  ]);

  const displayMessage = gatewayMessage || (message && message !== WAITING_BANK_MESSAGE ? message : "");
  const isSuccess = displayMessage.includes("thành công");

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50/40 to-white">
      <StorefrontHeader />

      <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        {/* Header banner */}
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-green-200">
                {isOrderPayment ? "SePay Payment Gateway" : "Ví mua hàng"}
              </p>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                {isOrderPayment ? "Thanh toán đơn hàng" : "Nạp tiền vào ví"}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-green-100">
                {isOrderPayment
                  ? "Hệ thống tạo cổng thanh toán có chữ ký bảo mật. Sau khi SePay xác nhận, đơn hàng sẽ được cập nhật tự động."
                  : "Chọn số tiền và quét QR. Tiền sẽ tự động cộng vào ví khi SePay xác nhận giao dịch thật."}
              </p>
            </div>
            <div className="rounded-xl bg-white/15 px-5 py-3 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-green-200">
                {isOrderPayment ? "Đơn hàng" : "Mã ví"}
              </p>
              <p className="mt-1 text-lg font-bold text-white">
                {orderCode || wallet?.paymentCode || "Đang tải"}
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase text-green-200">Số tiền</p>
              <p className="mt-1 text-lg font-bold text-white">{formatMoney(amount)}</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase text-green-200">Tài khoản nhận</p>
              <p className="mt-1 text-sm font-semibold text-white">OCB - SEPDA96945</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase text-green-200">Trạng thái</p>
              <p className="mt-1 text-sm font-semibold text-yellow-200">
                {isOrderPayment ? "Chờ thanh toán" : WAITING_BANK_MESSAGE}
              </p>
            </div>
          </div>
        </div>

        {displayMessage ? (
          <div className="mt-4 flex items-start gap-3 rounded-xl border px-5 py-4 shadow-sm" style={{
            backgroundColor: isSuccess ? "#f0fdf4" : "#fffbeb",
            borderColor: isSuccess ? "#bbf7d0" : "#fde68a",
          }}>
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-sm font-bold text-white" style={{
              backgroundColor: isSuccess ? "#16a34a" : "#d97706",
            }}>
              {isSuccess ? "✓" : "i"}
            </span>
            <div>
              <p className="text-sm font-semibold" style={{
                color: isSuccess ? "#15803d" : "#92400e",
              }}>
                {displayMessage}
              </p>
            </div>
          </div>
        ) : null}

        {/* Main content grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Left column: QR + amount selection */}
          <div>
            {isOrderPayment ? (
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-bold text-gray-900">Cổng thanh toán SePay</p>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  Bấm thanh toán để sang SePay, hoàn tất chuyển khoản rồi quay lại trang đơn hàng.
                </p>
                {gatewayCheckout ? (
                  <SePayGatewayCheckout checkout={gatewayCheckout} />
                ) : (
                  <div className="mt-4 flex h-12 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-sm font-semibold text-gray-500">
                    Đang sẵn sàng cổng thanh toán...
                  </div>
                )}
              </div>
            ) : null}

            <div className={isOrderPayment ? "mt-6" : ""}>
              {!orderCode && !wallet?.paymentCode ? (
                <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                  <div className="mx-auto mb-3 size-8 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
                  <p className="text-sm font-semibold text-gray-900">Đang tải mã ví thanh toán...</p>
                </div>
              ) : (
                <PayQrTopup
                  amount={amount}
                  onIntentChange={setTopupIntent}
                  onAmountChange={setAmount}
                  paymentContent={paymentContent}
                />
              )}
            </div>
          </div>

          {/* Right column: wallet balance + transactions */}
          <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-green-600">Ví thanh toán</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {wallet ? formatMoney(wallet.balance) : <span className="text-gray-300">Đang tải</span>}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Mã ví:{" "}
                <span className="font-semibold text-gray-900">{wallet?.paymentCode ?? "Đang tải"}</span>
              </p>
              <Link
                className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl border border-green-200 bg-green-50 px-4 text-sm font-semibold text-green-700 transition-colors hover:bg-green-100"
                href={returnTo}
              >
                Quay lại trang cá nhân
              </Link>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-green-600">
                  Giao dịch gần đây
                </p>
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                  {wallet?.transactions.length ?? 0} mục
                </span>
              </div>
              <div className="mt-4 space-y-2">
                {wallet?.transactions.length ? (
                  wallet.transactions.slice(0, 4).map((transaction) => (
                    <RecentTransaction key={transaction.id} transaction={transaction} />
                  ))
                ) : (
                  <p className="rounded-xl bg-gray-50 px-4 py-4 text-sm text-gray-500">
                    Chưa có giao dịch ví nào được ghi nhận.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-12">
        <StorefrontFooter />
      </div>
    </main>
  );
}

function RecentTransaction({
  transaction,
}: Readonly<{ transaction: PayTransaction }>) {
  const isCredit = Number(transaction.amount) >= 0;

  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50/50 px-4 py-3 transition-colors hover:bg-gray-50">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900 line-clamp-1">
          {transaction.description || "Giao dịch ví"}
        </p>
        <p className="mt-0.5 text-xs text-gray-500">
          {transaction.provider ?? "sepay"} &middot; {transaction.status}
        </p>
      </div>
      <p className={`shrink-0 text-sm font-bold ${isCredit ? "text-green-600" : "text-red-400"}`}>
        {isCredit ? "+" : "-"}
        {formatMoney(Math.abs(Number(transaction.amount)))}
      </p>
    </div>
  );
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

function getInitialAmount(value: string | null): number {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    return 10000;
  }

  return Math.round(amount);
}
