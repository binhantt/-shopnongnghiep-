"use client";

import { useEffect, useState } from "react";
import { payApi } from "../api";
import type { PayTopupIntent } from "../types";

const quickAmounts = [50000, 100000, 200000, 500000];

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

function getQrUrl(
  amount: number,
  paymentContent: string,
  config: PayTopupIntent | null,
): string {
  const customQrUrl = config?.qrUrlTemplate;
  const bankId = config?.bankId;
  const accountNo = config?.accountNo;
  const accountName = config?.accountName ?? "Do Binh An";

  if (customQrUrl) {
    return customQrUrl
      .replace("{amount}", String(amount))
      .replace("{addInfo}", encodeURIComponent(paymentContent));
  }

  if (bankId && accountNo) {
    const params = new URLSearchParams({
      accountName,
      addInfo: paymentContent,
      amount: String(amount),
    });

    return `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?${params.toString()}`;
  }

  const fallbackData = `Do Binh An | ${paymentContent} | ${amount} VND`;

  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(fallbackData)}`;
}

export function PayQrTopup({
  amount,
  onIntentChange,
  onAmountChange,
  paymentContent,
}: Readonly<{
  amount: number;
  onIntentChange?(intent: PayTopupIntent | null): void;
  onAmountChange(amount: number): void;
  paymentContent: string;
}>) {
  const [qrConfig, setQrConfig] = useState<PayTopupIntent | null>(null);

  useEffect(() => {
    void payApi
      .createTopupIntent({ amount, paymentContent })
      .then((intent) => {
        setQrConfig(intent);
        onIntentChange?.(intent);
      })
      .catch(() => {
        onIntentChange?.(null);
      });
  }, [amount, onIntentChange, paymentContent]);

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-gray-900">Chọn số tiền nạp</p>
        <p className="mt-1 text-xs leading-5 text-gray-500">QR sẽ tự cập nhật theo số tiền bạn chọn.</p>
        <label className="mt-4 block">
          <span className="text-xs font-semibold text-gray-600">Số tiền</span>
          <input
            className="mt-1 h-12 w-full rounded-lg border border-gray-200 bg-white px-3 text-base font-semibold text-gray-900 outline-none focus:border-green-600 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            min={10000}
            onChange={(event) => onAmountChange(Number(event.target.value))}
            required
            step={1000}
            type="number"
            inputMode="numeric"
            value={amount}
          />
        </label>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {quickAmounts.map((quickAmount) => (
            <button
              className="h-11 whitespace-nowrap rounded-lg border border-gray-200 bg-white px-2 text-sm font-semibold text-gray-600 hover:border-green-600 hover:bg-green-50 hover:text-green-600"
              key={quickAmount}
              onClick={() => onAmountChange(quickAmount)}
              type="button"
            >
              {formatMoney(quickAmount)}
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-lg bg-green-50 p-3">
          <p className="text-xs font-semibold uppercase text-green-600">Nội dung chuyển khoản</p>
          <p className="mt-1 break-all text-sm font-semibold text-gray-900">{paymentContent}</p>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex justify-center">
          <div className="rounded-lg bg-gray-50 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="QR nạp tiền vào tài khoản chủ shop"
              className="mx-auto aspect-square w-full max-w-60 rounded-lg bg-white object-contain p-2"
              src={getQrUrl(amount, paymentContent, qrConfig)}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
