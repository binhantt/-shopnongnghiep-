"use client";

import type { PaymentGatewayCheckout } from "../types";

const fieldOrder = [
  "order_amount",
  "merchant",
  "currency",
  "operation",
  "order_description",
  "order_invoice_number",
  "customer_id",
  "payment_method",
  "success_url",
  "error_url",
  "cancel_url",
  "signature",
];

export function SePayGatewayCheckout({
  checkout,
}: Readonly<{ checkout: PaymentGatewayCheckout }>) {
  return (
    <form action={checkout.action} className="mt-4" method="POST">
      {fieldOrder
        .filter((field) => checkout.fields[field] !== undefined)
        .map((field) => (
          <input
            key={field}
            name={field}
            type="hidden"
            value={checkout.fields[field]}
          />
        ))}
      <button
        className="h-12 w-full rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-dark)]"
        type="submit"
      >
        Thanh toán an toàn qua SePay
      </button>
    </form>
  );
}
