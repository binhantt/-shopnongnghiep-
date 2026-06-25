import type { Product } from "@/features/products/types";
import { getAssetUrl } from "@/shared/api/asset-url";

export function ProductThumb({ product }: Readonly<{ product: Product }>) {
  const imageUrl = getAssetUrl(product.images?.find((image) => image.isPrimary)?.imageUrl ?? product.images?.[0]?.imageUrl);
  const badge = typeof product.attributes.badge === "string" ? product.attributes.badge : "";

  return (
    <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg" style={{ backgroundColor: "#f3f4f6" }}>
      {imageUrl ? (
        <div aria-label={product.name} className="size-full bg-cover bg-center" role="img" style={{ backgroundImage: `url(${imageUrl})` }} />
      ) : (
        <span className="text-lg font-semibold" style={{ color: "#16a34a" }}>
          {product.name.slice(0, 1).toUpperCase()}
        </span>
      )}
      {badge ? (
        <span className="absolute bottom-1 left-1 max-w-[48px] truncate rounded px-1 text-[10px] font-semibold" style={{ backgroundColor: "#f0fdf4", color: "#16a34a" }}>
          {badge}
        </span>
      ) : null}
    </div>
  );
}
