"use client";

import type { CSSProperties } from "react";
import { useCartStore } from "../store";

export function AddToCartButton({
  className,
  label = "Them vao gio",
  productId,
  style,
}: Readonly<{
  className: string;
  label?: string;
  productId: string;
  style?: CSSProperties;
}>) {
  const { addItem, isLoading } = useCartStore();

  return (
    <button
      className={className}
      disabled={isLoading}
      onClick={() => void addItem(productId)}
      style={style}
      type="button"
    >
      {label}
    </button>
  );
}
