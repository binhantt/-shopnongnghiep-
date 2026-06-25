"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { useCategoriesStore } from "@/features/categories/store";
import type { Category } from "@/features/categories/types";
import { useProductsStore } from "@/features/products/store";
import type { Product } from "@/features/products/types";
import { getAssetUrl } from "@/shared/api/asset-url";
import { ProductVisual } from "./ProductVisual";
import { storefrontUi } from "../storefront-ui-tokens";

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

function getCategoryName(
  product: Product,
  categoriesById: Map<string, Category>,
): string {
  return product.categoryId
    ? categoriesById.get(product.categoryId)?.name ?? "Sản phẩm"
    : "Sản phẩm";
}

export function StorefrontCatalog() {
  const {
    categories,
    isLoading: categoriesLoading,
    loadCategories,
    message: categoriesMessage,
  } = useCategoriesStore();
  const {
    activeCategoryId,
    isLoading: productsLoading,
    loadProducts,
    message: productsMessage,
    products,
    setActiveCategory,
  } = useProductsStore();
  const categoriesById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );

  useEffect(() => {
    void loadCategories();
    void loadProducts();
  }, [loadCategories, loadProducts]);

  return (
    <>
      <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6" id="categories">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase" style={{ color: storefrontUi.accentDark }}>Danh mục</p>
            <h2 className="mt-1 text-2xl font-semibold" style={{ color: storefrontUi.text }}>Mua theo nhu cầu</h2>
          </div>
          <a className="text-sm font-semibold" href="#products" style={{ color: storefrontUi.accentDark }}>
            Xem tất cả
          </a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoriesLoading ? (
            <div className="rounded-lg bg-white p-5 text-sm text-zinc-500 shadow-sm sm:col-span-2 lg:col-span-4">
              Đang tải danh mục từ API...
            </div>
          ) : null}

          {!categoriesLoading && categories.length === 0 ? (
            <div className="rounded-lg bg-white p-5 text-sm text-zinc-500 shadow-sm sm:col-span-2 lg:col-span-4">
              {categoriesMessage || "Chưa có danh mục trong backend"}
            </div>
          ) : null}

          {categories.map((category, index) => (
            <button
              className="rounded-lg p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              key={category.id}
              onClick={() => void setActiveCategory(category.id)}
              style={{ backgroundColor: storefrontUi.panel, color: storefrontUi.text }}
            >
              <CategoryIcon category={category} index={index} />
              <h3 className="text-lg font-semibold">{category.name}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-500">
                {category.description ?? "Sản phẩm được chọn lọc theo danh mục"}
              </p>
              <p className="mt-5 text-sm font-semibold" style={{ color: storefrontUi.accentDark }}>
                {category.isActive ? "Đang hiển thị" : "Tạm ẩn"}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6" id="products">
        <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase" style={{ color: storefrontUi.accentDark }}>
              Sản phẩm nổi bật
            </p>
            <h2 className="mt-1 text-2xl font-semibold" style={{ color: storefrontUi.text }}>Đang được chọn nhiều</h2>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              className={`h-10 shrink-0 rounded-lg px-4 text-sm font-semibold ${
                activeCategoryId === ""
                  ? "text-white"
                  : "bg-white text-zinc-700 shadow-sm"
              }`}
              onClick={() => void setActiveCategory("")}
              style={activeCategoryId === "" ? { backgroundColor: storefrontUi.accent } : undefined}
            >
              Tất cả
            </button>
            {categories.map((category) => (
              <button
                className={`h-10 shrink-0 rounded-lg px-4 text-sm font-semibold ${
                  activeCategoryId === category.id
                    ? "text-white"
                    : "bg-white text-zinc-700 shadow-sm"
                }`}
                key={category.id}
                onClick={() => void setActiveCategory(category.id)}
                style={activeCategoryId === category.id ? { backgroundColor: storefrontUi.accent } : undefined}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {productsLoading ? (
          <div className="rounded-lg bg-white p-5 text-sm text-zinc-500 shadow-sm">
            Đang tải sản phẩm từ API...
          </div>
        ) : null}

        {!productsLoading && products.length === 0 ? (
          <div className="rounded-lg bg-white p-5 text-sm text-zinc-500 shadow-sm">
            {productsMessage || "Chưa có sản phẩm trong backend"}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <article
              className="rounded-lg p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              key={product.id}
              style={{ backgroundColor: storefrontUi.panel }}
            >
              <ProductVisual index={index} product={product} />
              <div className="p-2 pt-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="rounded-md px-2 py-1 text-xs font-semibold" style={{ backgroundColor: storefrontUi.accentSoft, color: storefrontUi.accentDark }}>
                    {product.stockQuantity > 0 ? "Còn hàng" : "Hết hàng"}
                  </span>
                  <span className="text-xs font-medium text-zinc-400">
                    {getCategoryName(product, categoriesById)}
                  </span>
                </div>
                <h3 className="min-h-12 text-base font-semibold leading-6" style={{ color: storefrontUi.text }}>{product.name}</h3>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm text-zinc-500">
                  {product.shortDescription ?? "Nông sản tươi được chọn lọc"}
                </p>
                <div className="mt-3">
                  <div>
                    <p className="text-lg font-semibold" style={{ color: storefrontUi.accentDark }}>
                      {formatPrice(product.price)}
                    </p>
                    <p className="text-sm text-zinc-400">SKU {product.sku}</p>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    className="inline-flex h-10 items-center justify-center rounded-lg px-3 text-sm font-semibold whitespace-nowrap text-white"
                    href={`/products/${product.id}`}
                    style={{ backgroundColor: storefrontUi.accent }}
                  >
                    Xem chi tiết
                  </Link>
                  <AddToCartButton
                    className="h-10 rounded-lg px-3 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
                    productId={product.id}
                    style={{ backgroundColor: storefrontUi.accentSoft, color: storefrontUi.accentDark }}
                  />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function CategoryIcon({
  category,
  index,
}: Readonly<{ category: Category; index: number }>) {
  if (category.imageUrl) {
    return (
      <div
        aria-label={category.name}
        className="mb-8 h-14 w-14 rounded-lg bg-cover bg-center shadow-sm"
        role="img"
        style={{ backgroundImage: `url(${getAssetUrl(category.imageUrl)})` }}
      />
    );
  }

  return (
    <div className="mb-8 grid h-14 w-14 place-items-center rounded-lg text-lg font-semibold" style={{ backgroundColor: storefrontUi.accentSoft, color: storefrontUi.accentDark }}>
      {index + 1}
    </div>
  );
}
