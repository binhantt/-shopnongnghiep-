import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { StorefrontFooter } from "@/features/navigation/components/StorefrontFooter";
import { StorefrontHeader } from "@/features/navigation/components/StorefrontHeader";
import type { Product } from "@/features/products/types";
import { ReviewSection } from "@/features/reviews/components/ReviewList";
import { getAssetUrl } from "@/shared/api/asset-url";
import { ServerApiError, serverApiRequest } from "@/shared/api/server-api";

type ProductDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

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

function getSpec(product: Product, key: string): string {
  const value = product.detail?.specification?.[key];

  return typeof value === "string" ? value : "";
}

function getDescriptionBlocks(product: Product): string[] {
  const value = product.detail?.specification?.descriptionBlocks;

  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function getAttribute(product: Product, key: string): string {
  const value = product.attributes?.[key];

  return typeof value === "string" ? value : "";
}

function getStockLabel(product: Product): string {
  if (product.stockQuantity <= 0) {
    return "Hết hàng";
  }

  if (product.stockQuantity < 10) {
    return `Chỉ còn ${product.stockQuantity}`;
  }

  return "Còn hàng";
}

function getFallbackTone(product: Product): string {
  void product;

  return "bg-[var(--accent-soft)]";
}

export default async function ProductDetailPage({ params }: Readonly<ProductDetailPageProps>) {
  const { id } = await params;
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.has("access_token");
  const productResult = await serverApiRequest<Product>(`/products/${id}?include=images,detail,reviews`)
    .then((product) => ({ product, status: 200 }))
    .catch((error: unknown) => ({
      product: null,
      status: error instanceof ServerApiError ? error.status : 500,
    }));

  if (!productResult.product && productResult.status === 404) {
    notFound();
  }

  if (!productResult.product) {
    return <ProductLoadError />;
  }

  const product = productResult.product;
  const images = product.images ?? [];
  const primaryImage = images.find((image) => image.isPrimary) ?? images[0];
  const descriptionBlocks = getDescriptionBlocks(product);
  const badge = getAttribute(product, "badge") || "GreenHarvest";
  const specs = [
    ["Loại sản phẩm", getSpec(product, "productType") || getSpec(product, "skinType")],
    ["Quy cách", getSpec(product, "volume") || getSpec(product, "weight")],
    ["Đặc điểm", getSpec(product, "texture")],
    ["Xuất xứ", product.origin ?? ""],
    ["SKU", product.sku],
    ["Tồn kho", getStockLabel(product)],
  ].filter(([, value]) => value);
  const careNotes = [
    getSpec(product, "benefits") || "Được chọn lọc từ nông trại đạt chuẩn, phù hợp cho bữa ăn tươi mới hằng ngày.",
    getSpec(product, "texture") ? `Đặc tính ${getSpec(product, "texture").toLowerCase()}, dễ cân nhắc theo món ăn và nhu cầu gia đình.` : "Phù hợp để thêm vào giỏ hàng cho bữa ăn gia đình.",
    product.origin ? `Nguồn gốc ${product.origin}.` : "Thông tin nguồn gốc được GreenHarvest kiểm tra trước khi lên kệ.",
  ];
  const qrTopupHref = `/pay?amount=${encodeURIComponent(product.price)}&returnTo=${encodeURIComponent(`/products/${product.id}`)}`;

  return (
    <main className="min-h-screen bg-white dark:bg-[var(--shop-surface)] text-gray-900 dark:text-[var(--shop-text)]">
      <StorefrontHeader />

      <section className="bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)]">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_380px] lg:grid-cols-[minmax(0,1.08fr)_420px] lg:py-8">
          <div className="min-w-0">
            {images.length >= 3 ? (
              <div className="grid gap-3 lg:grid-cols-[76px_minmax(0,1fr)]">
                <div className="order-2 grid grid-cols-4 gap-2 lg:order-1 lg:grid-cols-1">
                  {images.slice(0, 4).map((image, index) => (
                    <div
                      aria-label={image.altText ?? `${product.name} ${index + 1}`}
                      className={`aspect-square rounded-lg bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] bg-cover bg-center ${
                        image.id === primaryImage?.id ? "border-green-600" : "border-gray-200 dark:border-[var(--shop-border)]"
                      }`}
                      key={image.id}
                      role="img"
                      style={{ backgroundImage: `url(${getAssetUrl(image.imageUrl)})` }}
                    />
                  ))}
                </div>
                <div className="order-1 overflow-hidden rounded-lg lg:order-2 bg-white dark:bg-[var(--shop-surface)]">
                  {primaryImage ? (
                    <div
                      aria-label={primaryImage.altText ?? product.name}
                      className="aspect-[4/3] bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] bg-cover bg-center md:aspect-square lg:aspect-[4/3]"
                      role="img"
                      style={{ backgroundImage: `url(${getAssetUrl(primaryImage.imageUrl)})` }}
                    />
                  ) : (
                    <div className="relative aspect-[4/3] overflow-hidden bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)]">
                      <div className="absolute inset-x-10 bottom-8 top-10 rounded-lg bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] shadow-xl" />
                      <div className="absolute left-1/2 top-6 h-8 w-24 -translate-x-1/2 rounded-t-lg bg-gray-200" />
                      <div className="absolute left-1/2 top-24 h-28 w-20 -translate-x-1/2 rounded-lg bg-green-50" />
                      <p className="absolute bottom-8 left-8 right-8 text-center text-sm font-semibold text-gray-500 dark:text-[var(--shop-muted)]">
                        {product.name}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : images.length === 2 ? (
              <div className="grid gap-3 lg:grid-cols-[3fr_1fr]">
                <div className="overflow-hidden rounded-lg bg-white dark:bg-[var(--shop-surface)]">
                  <div
                    aria-label={images[0].altText ?? product.name}
                    className="aspect-[4/3] bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] bg-cover bg-center md:aspect-square lg:aspect-[4/3]"
                    role="img"
                    style={{ backgroundImage: `url(${getAssetUrl(images[0].imageUrl)})` }}
                  />
                </div>
                <div className="overflow-hidden rounded-lg bg-white dark:bg-[var(--shop-surface)]">
                  <div
                    aria-label={images[1].altText ?? `${product.name} 2`}
                    className="aspect-[4/3] bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] bg-cover bg-center md:aspect-square lg:aspect-[4/3]"
                    role="img"
                    style={{ backgroundImage: `url(${getAssetUrl(images[1].imageUrl)})` }}
                  />
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg bg-white dark:bg-[var(--shop-surface)]">
                {primaryImage ? (
                  <div
                    aria-label={primaryImage.altText ?? product.name}
                    className="aspect-[4/3] bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] bg-cover bg-center md:aspect-square lg:aspect-[4/3]"
                    role="img"
                    style={{ backgroundImage: `url(${getAssetUrl(primaryImage.imageUrl)})` }}
                  />
                ) : (
                  <div className="relative aspect-[4/3] overflow-hidden bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)]">
                    <div className="absolute inset-x-10 bottom-8 top-10 rounded-lg bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] shadow-xl" />
                    <div className="absolute left-1/2 top-6 h-8 w-24 -translate-x-1/2 rounded-t-lg bg-gray-200" />
                    <div className="absolute left-1/2 top-24 h-28 w-20 -translate-x-1/2 rounded-lg bg-green-50" />
                    <p className="absolute bottom-8 left-8 right-8 text-center text-sm font-semibold text-gray-500 dark:text-[var(--shop-muted)]">
                      {product.name}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="self-start rounded-lg p-4 shadow-sm sm:p-5 bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-600">
                {badge}
              </span>
              <span className="rounded-md bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-600">
                {getStockLabel(product)}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold leading-tight text-gray-900 dark:text-[var(--shop-text)] lg:text-3xl">{product.name}</h1>
            <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-[var(--shop-muted)]">
              {product.shortDescription ?? "Nông sản hữu cơ tươi mới, được chọn lọc và đóng gói cẩn thận trước khi giao."}
            </p>

            <div className="mt-4 border-y border-gray-200 dark:border-[var(--shop-border)] py-4">
              <p className="text-2xl font-semibold text-green-600 lg:text-3xl">{formatPrice(product.price)}</p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {specs.map(([label, value]) => (
                <div className="rounded-lg bg-white dark:bg-[var(--shop-surface)] p-2.5" key={label}>
                  <p className="text-xs font-semibold uppercase text-gray-400">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <AddToCartButton
                className="h-11 flex-1 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-100"
                productId={product.id}
              />
              <Link
                className="inline-flex h-11 items-center justify-center rounded-lg bg-green-50 px-5 text-sm font-semibold text-green-600 transition hover:bg-green-100"
                href={qrTopupHref}
              >
                Nạp QR
              </Link>
              <Link
                className="inline-flex h-11 items-center justify-center rounded-lg bg-white dark:bg-[var(--shop-surface)] px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
                href="/profile"
              >
                Tài khoản
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-gray-500 dark:text-[var(--shop-muted)]">
              <TrustRow label="Giao nhanh" />
              <TrustRow label="Đổi trả" />
              <TrustRow label="Tư vấn" />
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <DetailPanel eyebrow="Thông tin" title="Mô tả sản phẩm">
            <p className="text-gray-600 dark:text-[var(--shop-muted)]">{product.detail?.description ?? product.shortDescription ?? "Chưa có mô tả chi tiết."}</p>
            {descriptionBlocks.map((item) => (
              <p className="mt-3 text-gray-600 dark:text-[var(--shop-muted)]" key={item}>
                {item}
              </p>
            ))}
          </DetailPanel>

          <DetailPanel eyebrow="Dinh dưỡng" title="Công dụng và đặc điểm">
            <div className="grid gap-3 sm:grid-cols-3">
              {careNotes.map((item, idx) => (
                <div key={idx} className="rounded-lg bg-white dark:bg-[var(--shop-surface)] p-4">
                  <p className="text-gray-600 dark:text-[var(--shop-muted)]">{item}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-gray-600 dark:text-[var(--shop-muted)]">{getSpec(product, "ingredients") || "Đang cập nhật thông tin dinh dưỡng và thành phần."}</p>
          </DetailPanel>

          <DetailPanel eyebrow="Sử dụng" title="Hướng dẫn và chính sách">
            <p className="text-gray-600 dark:text-[var(--shop-muted)]">{product.detail?.usageGuide ?? "Sử dụng theo hướng dẫn trên bao bì."}</p>
            <p className="mt-3 text-gray-600 dark:text-[var(--shop-muted)]">{product.detail?.warrantyPolicy ?? "Hỗ trợ đổi trả theo chính sách của shop."}</p>
            {getSpec(product, "caution") ? <p className="mt-3 text-green-600">{getSpec(product, "caution")}</p> : null}
          </DetailPanel>
        </div>

        <aside className="space-y-5">
          <DetailPanel eyebrow="Tóm tắt" title="Điểm nổi bật">
            <ul className="space-y-3">
              {specs.slice(0, 5).map(([label, value]) => (
                <li className="flex items-start justify-between gap-4 border-b border-gray-200 dark:border-[var(--shop-border)] pb-3 last:border-0 last:pb-0" key={label}>
                  <span className="text-gray-500 dark:text-[var(--shop-muted)]">{label}</span>
                  <span className="text-right font-semibold text-gray-700">{value}</span>
                </li>
              ))}
            </ul>
          </DetailPanel>

          <div className="rounded-lg bg-green-50 p-5">
            <p className="text-sm font-semibold uppercase text-green-600">GreenHarvest</p>
            <h2 className="mt-2 text-xl font-semibold text-gray-900 dark:text-[var(--shop-text)]">Cần chọn nông sản phù hợp?</h2>
            <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-[var(--shop-muted)]">
              Lưu sản phẩm này và xem lại trong tài khoản để mua lại nhanh hơn cho bữa ăn sắp tới.
            </p>
            <Link
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 transition-colors"
              href="/profile"
            >
              Xem tài khoản
            </Link>
          </div>
        </aside>
      </section>

      <ReviewSection isAuthenticated={isAuthenticated} productId={product.id} />

      <StorefrontFooter />
    </main>
  );
}

function ProductLoadError() {
  return (
    <main className="min-h-screen bg-white dark:bg-[var(--shop-surface)] text-gray-900 dark:text-[var(--shop-text)]">
      <StorefrontHeader />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-lg bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] p-6 text-center shadow-sm">
          <p className="text-sm font-semibold uppercase text-green-600">
            Chi tiết sản phẩm
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-gray-900 dark:text-[var(--shop-text)]">
            Chưa tải được thông tin sản phẩm
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-[var(--shop-muted)]">
            Sản phẩm vẫn có thể tồn tại, nhưng frontend chưa kết nối được API backend. Vui lòng thử tải lại trang.
          </p>
          <Link
            className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white hover:bg-green-700 transition-colors"
            href="/#products"
          >
            Quay lại sản phẩm
          </Link>
        </div>
      </section>
      <StorefrontFooter />
    </main>
  );
}

function DetailPanel({
  children,
  eyebrow,
  title,
}: Readonly<{
  children: ReactNode;
  eyebrow: string;
  title: string;
}>) {
  return (
    <article className="rounded-lg bg-white dark:bg-[var(--shop-surface)] border border-gray-200 dark:border-[var(--shop-border)] p-5 text-sm leading-6 shadow-sm">
      <p className="text-xs font-semibold uppercase text-green-600">{eyebrow}</p>
      <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-[var(--shop-text)]">{title}</h2>
      <div className="mt-3 text-gray-600 dark:text-[var(--shop-muted)]">{children}</div>
    </article>
  );
}

function TrustRow({ label }: Readonly<{ label: string }>) {
  return (
    <div className="rounded-lg bg-white dark:bg-[var(--shop-surface)] p-2.5">
      <span className="mx-auto block size-2 rounded-full bg-green-600" />
      <p className="mt-2 font-semibold text-gray-700">{label}</p>
    </div>
  );
}
