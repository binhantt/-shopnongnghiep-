"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { useCategoriesStore } from "@/features/categories/store";
import type { Category } from "@/features/categories/types";
import { useHeroStore } from "@/features/hero/store";
import type { HeroContent } from "@/features/hero/types";
import { StorefrontFooter } from "@/features/navigation/components/StorefrontFooter";
import { StorefrontHeader } from "@/features/navigation/components/StorefrontHeader";
import { useProductsStore } from "@/features/products/store";
import type { Product } from "@/features/products/types";
import { getAssetUrl } from "@/shared/api/asset-url";
import { CategoryDecoration } from "@/features/categories/components/CategoryDecoration";
import { ProductDecoration } from "@/features/products/components/ProductDecoration";
import { ShippingDecoration } from "@/features/storefront/components/ShippingDecoration";
import { MissionDecoration } from "@/features/storefront/components/MissionDecoration";
import { SupportDecoration } from "@/features/storefront/components/SupportDecoration";
import { StarRating } from "@/features/reviews/components/StarRating";
import { BestSellingProducts } from "@/features/products/components/BestSellingProducts";

/*
 * ============================================================================
 * DESIGN SYSTEM: 3‑Color Palette + White
 * ============================================================================
 *
 *  Green  (#16a34a) → Health, Eco (brand accent)
 *  Orange (#f97316) → Dynamic, Purchase (CTA)
 *  Blue   (#2563eb) → Trust, Info
 *  White            → Panels, surfaces
 *
 *  F‑Pattern: heading row → left‑heavy content grid
 *  Z‑Pattern: hero top‑bar → diagonal headline → bottom CTA
 * ============================================================================
 */

/* ─── helpers ─────────────────────────────────────────────────── */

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

function getProductImage(product: Product): string {
  const primaryImage = product.images?.find((i) => i.isPrimary) ?? product.images?.[0];
  return primaryImage ? getAssetUrl(primaryImage.imageUrl) : "";
}

/* ─── badge helper ────────────────────────────────────────────── */

const BADGE_VARIANTS: Record<string, string> = {
  eco: "bg-green-100 text-green-700",
  cta: "bg-orange-100 text-orange-600",
  info: "bg-blue-100 text-blue-700",
};

function Badge({ label, variant = "info" }: { label: string; variant?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${BADGE_VARIANTS[variant] ?? BADGE_VARIANTS.info}`}>
      <span className="size-1.5 rounded-full bg-current opacity-60" />
      {label}
    </span>
  );
}

/* =================================================================
   MAIN PAGE — Z‑Pattern Hero → F‑Pattern Sections
   ================================================================= */

export function StorefrontHomePage() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("q")?.trim() ?? "";
  const { categories, isLoading: catLoading, loadCategories, message: catMessage } = useCategoriesStore();
  const { hero, loadHero } = useHeroStore();
  const { isLoading: prodLoading, loadProducts, message: prodMessage, products, searchQuery: activeSearchQuery, setActiveCategory } = useProductsStore();

  useEffect(() => {
    void loadCategories();
    void loadHero();
    void loadProducts("", searchQuery);
  }, [loadCategories, loadHero, loadProducts, searchQuery]);

  useEffect(() => {
    document.documentElement.classList.add("hide-scrollbar");
    return () => document.documentElement.classList.remove("hide-scrollbar");
  }, []);

  async function handleCategorySelect(id: string) {
    await setActiveCategory(id);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="min-h-screen bg-white text-gray-900 antialiased dark:bg-[var(--shop-bg)] dark:text-[var(--shop-text)]">
      <StorefrontHeader />

      {/* ── Z‑PATTERN HERO ── */}
      <HeroSection hero={hero} />

      {/* ── F‑PATTERN: CATEGORIES ── */}
      <CategoryGrid
        categories={categories.slice(0, 4)}
        isLoading={catLoading}
        message={catMessage}
        onSelectCategory={handleCategorySelect}
      />

      {/* ── F‑PATTERN: PRODUCTS ── */}
      <ProductSection
        activeSearchQuery={activeSearchQuery}
        isLoading={prodLoading}
        message={prodMessage}
        onShowAll={() => void loadProducts("", "")}
        products={products}
      />

      {/* ── BÁN CHẠY ── */}
      <BestSellingProducts />

      {/* ── F‑PATTERN: SHIPPING ── */}
      <ShippingSection />

      {/* ── F‑PATTERN: MISSION ── */}
      <MissionSection />

      {/* ── F‑PATTERN: SUPPORT ── */}
      <SupportSection />

      <StorefrontFooter />
    </main>
  );
}

/* =================================================================
   Z‑PATTERN HERO
   Top‑left badge → top‑right (implied nav is above us)
   Diagonally: large headline commands centre
   Bottom‑left: description → bottom‑right: CTA buttons
   ================================================================= */

function HeroSection({ hero }: { hero: HeroContent }) {
  const bgImage = hero.imageUrl ?? "";
  const primary = hero.actions.find((a) => a.variant === "primary") ?? hero.actions[0];
  const secondary = hero.actions.find((a) => a.variant === "secondary") ?? hero.actions[1];

  return (
    <section
      className="relative flex min-h-[calc(100dvh-64px)] flex-col overflow-hidden"
      id="home"
    >
      {/* Background */}
      {bgImage ? (
        <>
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgImage})` }} />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/85 via-slate-900/50 to-slate-900/70" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
          <div className="absolute -left-40 -top-40 size-[30rem] rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute -right-32 top-1/3 size-[24rem] rounded-full bg-emerald-400/8 blur-3xl" />
          <div className="absolute bottom-0 left-1/4 size-[20rem] rounded-full bg-teal-500/8 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        </>
      )}
      {/* Subtle bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white dark:from-[#0F172A] to-transparent z-10" />

      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 sm:px-6">
        {/* ── Z top bar: badge (left) + (implied nav right) ── */}
        <div className="flex items-start pt-12">
          <Badge label={hero.eyebrow} variant="cta" />
        </div>

        {/* ── Z diagonal: centre‑weighted headline ── */}
        <div className="flex flex-1 flex-col justify-center py-12">
          <h1 className="max-w-3xl text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl">
            {hero.title}
          </h1>
        </div>

        {/* ── Z bottom bar: description (left) + CTA (right) ── */}
        <div className="flex flex-col items-start justify-between gap-8 pb-12 sm:flex-row sm:items-end">
          <p className="max-w-xl text-base leading-7 text-white/60 sm:text-lg sm:leading-8">
            {hero.description}
          </p>
          <div className="flex shrink-0 flex-wrap gap-4">
            {primary && (
              <a
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-emerald-600 hover:shadow-xl active:scale-[0.97]"
                href={primary.href}
              >
                {primary.label}
                <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            )}
            {secondary && (
              <a
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold text-white/80 transition-colors hover:border-white/50 hover:text-white"
                href={secondary.href}
              >
                {secondary.label}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =================================================================
   F‑PATTERN: CATEGORY GRID
   F top‑bar: section label + heading
   F left: first tile spans 2 cols (visual anchor)
   Content fills right
   ================================================================= */

function CategoryGrid({
  categories, isLoading, message, onSelectCategory,
}: {
  categories: Category[];
  isLoading: boolean;
  message: string;
  onSelectCategory(id: string): void;
}) {
  return (
    <section className="relative mx-auto w-full max-w-7xl overflow-hidden px-4 py-20 sm:px-6" id="categories">
      <CategoryDecoration />
      {/* F top‑bar */}
      <div className="mb-2">
        <Badge label="Danh mục" variant="eco" />
      </div>
      <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl dark:text-[var(--shop-text)]">
        Danh mục sản phẩm
      </h2>
      <div className="mt-3 h-1 w-16 rounded-full bg-green-500" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {isLoading && <StateCard text="Đang tải danh mục..." />}
        {!isLoading && categories.length === 0 && (
          <StateCard text={message || "Chưa có danh mục."} />
        )}
        {categories.map((cat) => (
          <CategoryTile
            key={cat.id}
            category={cat}
            onSelect={onSelectCategory}
          />
        ))}
      </div>
    </section>
  );
}

function CategoryTile({
  category, onSelect,
}: {
  category: Category;
  onSelect(id: string): void;
}) {
  const img = category.imageUrl ? getAssetUrl(category.imageUrl) : "";

  return (
    <button
      className={`group relative min-h-56 overflow-hidden rounded-2xl text-left shadow-md transition-all hover:-translate-y-1 hover:shadow-xl ${img ? "text-white bg-cover bg-center" : "text-gray-900 bg-white border border-gray-200 dark:text-[var(--shop-text)] dark:bg-[var(--shop-surface)] dark:border-[var(--shop-border)]"}`}
      onClick={() => onSelect(category.id)}
      type="button"
    >
      {!img && <div className="absolute inset-0 bg-gray-50 opacity-40 dark:bg-[var(--shop-surface)]" />}
      {img && <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />}
      {img && <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url(${img})` }} />}
      <div className="relative flex h-full min-h-56 flex-col justify-end p-7">
        <h3 className="text-3xl font-bold drop-shadow-sm">{category.name}</h3>
        <p className={`mt-2 text-xs drop-shadow-sm ${img ? "text-white/70" : "text-gray-500 dark:text-[var(--shop-muted)]"}`}>
          {category.description || "Đang cập nhật…"}
        </p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-orange-400 transition-all group-hover:gap-2.5">
          Xem sản phẩm
          <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </button>
  );
}

/* =================================================================
   F‑PATTERN: PRODUCTS
   ================================================================= */

function ProductSection({
  activeSearchQuery, isLoading, message, onShowAll, products,
}: {
  activeSearchQuery: string;
  isLoading: boolean;
  message: string;
  onShowAll(): void;
  products: Product[];
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? products : products.slice(0, 4);

  return (
    <section className="relative scroll-mt-20 overflow-hidden bg-gray-50 py-20 dark:bg-[var(--shop-bg)]" id="products">
      <ProductDecoration />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* F top‑bar */}
        <div className="mb-2">
          <Badge label="Sản phẩm" variant="cta" />
        </div>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl dark:text-[var(--shop-text)]">Lựa chọn tươi mới</h2>
            <div className="mt-3 h-1 w-16 rounded-full bg-orange-500" />
            <p className="mt-2 text-xs text-gray-400 dark:text-[var(--shop-muted)]">
              {activeSearchQuery
                ? `Kết quả cho "${activeSearchQuery}"`
                : "Nông sản hữu cơ từ nông trại đến bàn ăn"}
            </p>
          </div>
          {(products.length > 4 || activeSearchQuery) && (
            <button
              className="hidden shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-orange-400 transition-colors hover:text-orange-300 sm:inline-flex"
              onClick={() => {
                if (activeSearchQuery) {
                  onShowAll();
                  setShowAll(true);
                  return;
                }
                setShowAll((v) => !v);
              }}
              type="button"
            >
              {activeSearchQuery ? "Xem toàn bộ cửa hàng" : showAll ? "Thu gọn" : "Xem toàn bộ cửa hàng"}
              <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading && <StateCard text="Đang tải sản phẩm..." />}
          {!isLoading && products.length === 0 && (
            <StateCard text={message || "Chưa có sản phẩm."} />
          )}
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: Product }) {
  const img = getProductImage(product);

  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-orange-500/20 hover:shadow-xl hover:shadow-orange-500/5 dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
      <Link href={`/products/${product.id}`}>
        <div className={`relative aspect-[1.05] overflow-hidden ${img ? "bg-cover bg-center" : "grid place-items-center bg-gray-50 dark:bg-[var(--shop-surface)]"}`} style={img ? { backgroundImage: `url(${img})` } : undefined}>
          {!img && (
            <div className="flex flex-col items-center gap-2 px-4 text-center">
              <svg aria-hidden="true" className="size-8 text-gray-300 dark:text-[var(--shop-muted)]" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24">
                <rect height="14" rx="2" width="18" x="3" y="3" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
              <span className="text-xs text-gray-400 dark:text-[var(--shop-muted)]">{product.name}</span>
            </div>
          )}
          {/* Orange CTA badge for "active" */}
          <span className="absolute left-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white shadow-md">
            {product.status === "active" ? "Đang bán" : product.status}
          </span>
        </div>
      </Link>
      <div className="p-4">
        <p className="text-[11px] text-gray-400 dark:text-[var(--shop-muted)]">Còn lại {product.stockQuantity}</p>
        <h3 className="mt-1 line-clamp-1 text-base font-bold text-gray-900 transition-colors group-hover:text-orange-400 dark:text-[var(--shop-text)]">{product.name}</h3>
        {product.reviewCount !== undefined && product.reviewCount > 0 && (
          <div className="mt-1 flex items-center gap-1.5">
            <StarRating rating={product.averageRating ?? 0} size="sm" />
            <span className="text-[11px] text-gray-400 dark:text-[var(--shop-muted)]">
              ({product.reviewCount})
            </span>
          </div>
        )}
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-lg font-bold text-orange-400">{formatPrice(product.price)}</p>
          <AddToCartButton
            className="grid size-9 place-items-center rounded-full bg-orange-500 text-sm font-bold text-white shadow-md transition-all hover:bg-orange-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 active:scale-90"
            label="+"
            productId={product.id}
          />
        </div>
      </div>
    </article>
  );
}

function StateCard({ text }: { text: string }) {
  return (
    <div className="rounded-2xl p-6 text-sm font-semibold col-span-full" style={{ backgroundColor: "var(--shop-surface)", color: "var(--shop-muted)" }}>
      {text}
    </div>
  );
}

/* =================================================================
   F‑PATTERN: SHIPPING
   F top‑bar: heading across full width
   F left: truck icon (visual anchor)
   Content: description + commitment cards
   ================================================================= */

function ShippingSection() {
  return (
    <section className="relative mx-auto w-full max-w-7xl overflow-hidden px-4 py-20 sm:px-6" id="shipping">
      <ShippingDecoration />
      {/* F top‑bar */}
      <div className="mb-2 text-center sm:text-left">
        <Badge label="Vận chuyển" variant="info" />
      </div>
      <h2 className="text-center text-4xl font-extrabold tracking-tight text-gray-900 sm:text-left sm:text-5xl dark:text-[var(--shop-text)]">
        Vận chuyển nhanh chóng
      </h2>
      <div className="mt-3 h-1 w-16 rounded-full bg-blue-500 sm:mx-0 sm:ml-0" />

      {/* Description row with icon */}
      <div className="mt-10 flex items-start gap-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50">
          <svg aria-hidden="true" className="size-7 text-blue-500" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24">
            <rect height="7" rx="1" width="15" x="1" y="10" />
            <path d="M16 10V6a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v10a2 2 0 0 0 2 2h14" />
            <circle cx="18" cy="18" r="2" />
            <circle cx="6" cy="18" r="2" />
          </svg>
        </div>
        <div>
          <p className="font-semibold text-gray-900 dark:text-[var(--shop-text)]">Giao hàng tận nơi</p>
          <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-[var(--shop-muted)]">
            Chúng tôi giao hàng nhanh chóng và cẩn thận từ nông trại đến bàn ăn của bạn. Sản phẩm được đóng gói giữ tươi và vận chuyển trong khu vực hỗ trợ.
          </p>
        </div>
      </div>

      {/* Commitment cards */}
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        {[
          { icon: CheckIcon, title: "Giao hàng nhanh", desc: "Nhận hàng trong 24-48h trong khu vực hỗ trợ", color: "text-green-400 bg-green-500/15" },
          { icon: ShieldIcon, title: "Đóng gói an toàn", desc: "Bảo quản tươi ngon trong suốt hành trình", color: "text-orange-400 bg-orange-500/15" },
          { icon: CheckIcon, title: "Cam kết chất lượng", desc: "Đổi trả miễn phí nếu sản phẩm không đạt", color: "text-blue-400 bg-blue-500/15" },
        ].map((card) => (
          <div
            key={card.title}
            className="group rounded-xl border border-gray-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-green-300 hover:shadow-lg shadow-sm dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]"
          >
            <div className="flex items-start gap-4">
              <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors ${card.color} group-hover:scale-110`}>
                <card.icon />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-[var(--shop-text)]">{card.title}</p>
                <p className="mt-1 text-xs leading-4 text-gray-400 dark:text-[var(--shop-muted)]">{card.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =================================================================
   F‑PATTERN: MISSION
   ================================================================= */

function MissionSection() {
  return (
    <section className="relative overflow-hidden bg-gray-50 py-20 dark:bg-[var(--shop-bg)]" id="mission">
      <MissionDecoration />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* F top‑bar */}
        <div className="mb-2 text-center">
          <Badge label="Sứ mệnh" variant="eco" />
        </div>
        <h2 className="text-center text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl dark:text-[var(--shop-text)]">
          Nông sản sạch cho mọi nhà
        </h2>
        <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-green-500" />

        {/* F‑pattern: cards left-to-right */}
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: ShieldIcon, title: "Nguồn gốc rõ ràng",
              desc: "Mỗi sản phẩm đều có nguồn gốc từ nông trại đạt chuẩn, kiểm tra trước khi lên kệ.",
              accent: "text-green-400 bg-green-500/15",
            },
            {
              icon: UsersIcon, title: "Kết nối nông trại",
              desc: "Đưa nông sản hữu cơ từ nông trại đến bàn ăn gia đình, không qua trung gian.",
              accent: "text-orange-400 bg-orange-500/15",
            },
            {
              icon: CheckIcon, title: "Cam kết chất lượng",
              desc: "Kiểm tra chất lượng đầu vào và đóng gói cẩn thận trước khi giao đến tay bạn.",
              accent: "text-blue-400 bg-blue-500/15",
            },
          ].map((item) => (
            <div key={item.title} className="group rounded-xl border border-gray-200 bg-white p-6 text-center transition-all hover:-translate-y-0.5 hover:border-green-300 hover:shadow-lg shadow-sm dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
              <div className={`mx-auto flex size-14 items-center justify-center rounded-full transition-colors ${item.accent} group-hover:scale-110`}>
                <item.icon />
              </div>
              <h3 className="mt-5 text-xl font-bold text-gray-900 dark:text-[var(--shop-text)]">{item.title}</h3>
              <p className="mt-2 text-xs leading-5 text-gray-400 dark:text-[var(--shop-muted)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =================================================================
   F‑PATTERN: SUPPORT
   ================================================================= */

function SupportSection() {
  const cards = [
    {
      icon: PhoneIcon, title: "Hotline", desc: "Gọi ngay để được tư vấn và hỗ trợ đặt hàng nhanh nhất.",
      value: "0329 104 253", accent: "text-orange-400 bg-orange-500/15",
    },
    {
      icon: MailIcon, title: "Email", desc: "Gửi thư cho chúng tôi, sẽ phản hồi trong 24h.",
      value: "dodinhan17@gmail.com", accent: "text-blue-400 bg-blue-500/15",
    },
    {
      icon: ClockIcon, title: "Giờ làm việc", desc: "Tất cả các ngày trong tuần, kể cả cuối tuần.",
      value: "08:00 — 21:00", accent: "text-green-400 bg-green-500/15",
    },
    {
      icon: MapPinIcon, title: "Địa chỉ", desc: "Văn phòng làm việc trực tiếp với khách hàng.",
      value: "Hồ Chí Minh, Việt Nam", accent: "text-blue-400 bg-blue-500/15",
    },
  ];

  return (
    <section className="relative overflow-hidden py-20" id="support">
      <SupportDecoration />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* F top‑bar */}
        <div className="mb-2 text-center">
          <Badge label="Hỗ trợ" variant="info" />
        </div>
        <h2 className="text-center text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl dark:text-[var(--shop-text)]">
          Chúng tôi có thể giúp gì cho bạn?
        </h2>
        <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-blue-500" />

        {/* F‑pattern: 2×2 grid */}
        <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <div key={c.title} className="group rounded-xl border border-gray-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-green-300 hover:shadow-lg shadow-sm dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
              <div className="flex items-start gap-4">
                <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors ${c.accent} group-hover:scale-110`}>
                  <c.icon />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-[var(--shop-text)]">{c.title}</p>
                  <p className="mt-1 text-xs leading-4 text-gray-400 dark:text-[var(--shop-muted)]">{c.desc}</p>
                  <p className="mt-2 font-semibold text-gray-900 dark:text-[var(--shop-text)]">{c.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =================================================================
   INLINE ICON COMPONENTS
   ================================================================= */

function CheckIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6" />
      <path d="M16 12H8" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
