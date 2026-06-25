"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { productsApi } from "@/features/products/api";
import type { Product } from "@/features/products/types";
import { getAssetUrl } from "@/shared/api/asset-url";

function formatPrice(value: string): string {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("vi-VN", {
        currency: "VND",
        maximumFractionDigits: 0,
        style: "currency",
      }).format(amount)
    : value;
}

function BestSellingDecoration() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      <svg width="100" height="120" viewBox="0 0 100 120" fill="none" className="absolute -bottom-4 -right-4 text-orange-500/10 dark:text-orange-400/20" xmlns="http://www.w3.org/2000/svg">
        <path d="M75 105 Q65 90 70 75 Q60 80 55 70 Q50 60 60 55 Q55 48 58 40 Q62 32 68 38 Q70 30 78 28 Q86 26 86 34 Q92 30 94 38 Q96 46 90 48 Q94 54 92 62 Q90 70 84 68 Q88 78 82 88 Q76 98 75 105Z" fill="currentColor" opacity="0.4" />
        <circle cx="20" cy="20" r="4" fill="currentColor" opacity="0.2" />
        <circle cx="35" cy="10" r="2.5" fill="currentColor" opacity="0.15" />
        <circle cx="85" cy="15" r="3" fill="currentColor" opacity="0.2" />
      </svg>
    </div>
  );
}

export function BestSellingProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productsApi
      .getBestSelling(8)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-orange-50/40 to-white py-16 dark:from-[var(--shop-bg)] dark:to-[var(--shop-surface)]" id="best-selling">
      <BestSellingDecoration />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mb-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3.5 py-1 text-xs font-semibold text-orange-600">
            <span className="size-1.5 rounded-full bg-current opacity-60" />
            Bán chạy
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-[var(--shop-text)]">
              Sản phẩm bán chạy
            </h2>
            <div className="mt-3 h-1 w-16 rounded-full bg-orange-500" />
            <p className="mt-2 text-sm text-gray-400 dark:text-[var(--shop-muted)]">
              Được khách hàng yêu thích nhất
            </p>
          </div>
          <Link
            className="hidden shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-orange-400 transition-colors hover:text-orange-300 sm:inline-flex"
            href="/products"
          >
            Xem tất cả
            <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading &&
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-gray-200 bg-white p-4 dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
                <div className="aspect-[1.05] w-full rounded-xl bg-gray-200" />
                <div className="mt-4 h-3 w-16 rounded bg-gray-200" />
                <div className="mt-2 h-4 w-3/4 rounded bg-gray-200" />
                <div className="mt-3 h-5 w-20 rounded bg-gray-200" />
              </div>
            ))}

          {!loading &&
            products.map((product, index) => {
              const img = (product.images?.find((i) => i.isPrimary) ?? product.images?.[0])?.imageUrl;

              return (
                <Link
                  key={product.id}
                  className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-orange-500/20 hover:shadow-xl dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]"
                  href={`/products/${product.id}`}
                >
                  {/* Top badge */}
                  <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white shadow-md">
                    <svg aria-hidden="true" className="size-3" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    #{index + 1}
                  </div>

                  {/* Image */}
                  <div
                    className={`aspect-[1.05] w-full ${img ? "bg-cover bg-center" : "grid place-items-center bg-gray-50 dark:bg-[var(--shop-surface)]"}`}
                    style={img ? { backgroundImage: `url(${getAssetUrl(img)})` } : undefined}
                  >
                    {!img && (
                      <div className="flex flex-col items-center gap-2 px-4 text-center">
                        <svg aria-hidden="true" className="size-8 text-gray-300" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24">
                          <rect height="14" rx="2" width="18" x="3" y="3" />
                          <circle cx="9" cy="9" r="2" />
                          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        </svg>
                        <span className="text-xs text-gray-400">{product.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="line-clamp-1 text-base font-bold text-gray-900 transition-colors group-hover:text-orange-400 dark:text-[var(--shop-text)]">
                      {product.name}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-gray-400 dark:text-[var(--shop-muted)]">
                      {product.shortDescription ?? "Nông sản hữu cơ"}
                    </p>
                    <p className="mt-3 text-lg font-bold text-orange-400">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </Link>
              );
            })}

          {!loading && products.length === 0 && (
            <div className="col-span-full rounded-2xl bg-white p-8 text-center text-sm text-gray-400 dark:bg-[var(--shop-surface)] dark:text-[var(--shop-muted)]">
              Chưa có dữ liệu bán chạy
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
