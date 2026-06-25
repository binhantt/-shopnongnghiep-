import type { Product } from "@/features/products/types";
import { getAssetUrl } from "@/shared/api/asset-url";

const swatches = [
  "from-lime-50 to-emerald-200",
  "from-emerald-50 to-teal-200",
  "from-amber-50 to-orange-200",
  "from-lime-50 to-emerald-200",
  "from-sky-50 to-lime-200",
];

export function ProductVisual({
  product,
  index,
}: Readonly<{
  product: Product;
  index: number;
}>) {
  const image = product.images?.find((item) => item.isPrimary) ?? product.images?.[0];

  if (image) {
    return (
      <div
        aria-label={image.altText ?? product.name}
        className="h-52 rounded-lg bg-cover bg-center"
        role="img"
        style={{ backgroundImage: `url(${getAssetUrl(image.imageUrl)})` }}
      />
    );
  }

  return (
    <div className={`relative h-52 overflow-hidden rounded-lg bg-gradient-to-br ${swatches[index % swatches.length]}`}>
      <div className="absolute left-6 top-6 h-16 w-16 rounded-full bg-white/55" />
      <div className="absolute bottom-4 right-5 h-24 w-20 rounded-lg bg-white/60 blur-sm" />
      <div className="absolute left-1/2 top-10 h-28 w-32 -translate-x-1/2 rounded-b-2xl rounded-t-lg bg-white shadow-xl">
        <div className="mx-auto mt-4 flex h-16 w-24 items-center justify-center gap-1">
          <span className="size-8 rounded-full bg-[var(--accent)]" />
          <span className="size-7 rounded-full bg-amber-300" />
          <span className="size-8 rounded-full bg-lime-300" />
        </div>
        <div className="mx-auto mt-3 h-2 w-20 rounded-full bg-zinc-200" />
        <div className="mx-auto mt-2 h-2 w-14 rounded-full bg-zinc-200" />
      </div>
      <div className="absolute left-1/2 top-4 h-5 w-16 -translate-x-1/2 rounded-t-md bg-amber-900" />
    </div>
  );
}
