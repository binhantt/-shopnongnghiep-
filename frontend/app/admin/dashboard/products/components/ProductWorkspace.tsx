import type { ReactNode } from "react";
import { formatAdminMoney } from "@/features/admin/format";
import type { Category } from "@/features/categories/types";
import type { Product } from "@/features/products/types";
import { createProductAction } from "../actions";
import { ProductForm } from "./ProductForm";
import { ProductModal } from "./ProductModal";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const TEXT_MUTED = "#6b7280";
const ACCENT = "#16a34a";

export function ProductWorkspace({
  categories,
  products,
}: Readonly<{
  categories: Category[];
  products: Product[];
}>) {
  const activeProducts = products.filter((product) => product.status === "active").length;
  const lowStockProducts = products.filter((product) => product.stockQuantity <= 10).length;
  const stockValue = products.reduce((sum, product) => sum + Number(product.price || 0) * product.stockQuantity, 0);

  return (
    <section className="overflow-hidden rounded-lg border" style={{ backgroundColor: CARD_BG, borderColor: BORDER }}>
      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
            Workspace sản phẩm
          </p>
          <h2 className="mt-1 text-2xl font-semibold" style={{ color: "#111827" }}>Sản phẩm nổi bật</h2>
          <p className="mt-2 text-sm" style={{ color: TEXT_MUTED }}>
            Thêm, sửa, xóa và quản lý chi tiết sản phẩm trong một khu vực riêng.
          </p>
        </div>
        <ProductModal
          subtitle="Tạo sản phẩm"
          title="Thêm sản phẩm mới"
          triggerClassName="inline-flex h-10 min-w-32 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-green-700"
          triggerLabel="Thêm sản phẩm"
        >
          <ProductForm action={createProductAction} categories={categories} submitLabel="Tạo sản phẩm" />
        </ProductModal>
      </div>
      <div className="grid border-t sm:grid-cols-2 xl:grid-cols-4" style={{ borderColor: BORDER }}>
        <ProductStat label="Tổng" value={products.length} />
        <ProductStat label="Đang bán" value={activeProducts} />
        <ProductStat label="Sắp hết hàng" value={lowStockProducts} />
        <ProductStat label="Giá trị tồn kho" value={formatAdminMoney(String(stockValue))} />
      </div>
    </section>
  );
}

function ProductStat({ label, value }: Readonly<{ label: string; value: ReactNode }>) {
  return (
    <div className="border-b px-5 py-4 sm:border-r xl:border-b-0 last:border-r-0" style={{ borderColor: BORDER }}>
      <p className="text-xs font-semibold uppercase" style={{ color: TEXT_MUTED }}>{label}</p>
      <p className="mt-1 truncate text-xl font-semibold" style={{ color: "#111827" }}>{value}</p>
    </div>
  );
}
