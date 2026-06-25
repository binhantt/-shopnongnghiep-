import { AdminSearchBox } from "@/features/admin/components/AdminSearchBox";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { formatAdminMoney } from "@/features/admin/format";
import type { Category } from "@/features/categories/types";
import type { Product } from "@/features/products/types";
import { deleteProductAction, updateProductAction } from "../actions";
import { ProductForm } from "./ProductForm";
import { ProductModal } from "./ProductModal";
import { ProductThumb } from "./ProductThumb";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const TEXT_MUTED = "#6b7280";
const ACCENT = "#16a34a";
const ROW_BORDER = "#e5e7eb";

export function ProductTable({
  categories,
  initialQuery,
  products,
}: Readonly<{
  categories: Category[];
  initialQuery: string;
  products: Product[];
}>) {
  const categoriesById = new Map(categories.map((category) => [category.id, category.name]));

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border" style={{ backgroundColor: CARD_BG, borderColor: BORDER }}>
      <div className="flex items-center justify-between gap-4 border-b p-5" style={{ borderColor: BORDER }}>
        <div>
          <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
            Quản lý
          </p>
          <h2 className="text-xl font-semibold" style={{ color: "#111827" }}>Danh sách sản phẩm</h2>
        </div>
        <AdminStatusBadge tone="accent">{products.length} sản phẩm</AdminStatusBadge>
      </div>
      <div className="border-b p-5" style={{ borderColor: BORDER }}>
        <AdminSearchBox
          embedded
          initialQuery={initialQuery}
          key={initialQuery}
          placeholder="Tìm theo tên sản phẩm hoặc SKU..."
        />
      </div>

      <div className="min-w-0 overflow-hidden px-5 pb-3">
        <table className="w-full table-fixed text-left text-sm">
          <thead>
            <tr className="border-b" style={{ borderColor: BORDER, color: TEXT_MUTED }}>
              <th className="w-[36%] py-3 pr-3 font-semibold">Sản phẩm</th>
              <th className="w-[16%] py-3 pr-3 font-semibold">Danh mục</th>
              <th className="w-[14%] py-3 pr-3 font-semibold">Giá</th>
              <th className="w-[10%] py-3 pr-3 font-semibold">Tồn kho</th>
              <th className="w-[10%] py-3 pr-3 font-semibold">Trạng thái</th>
              <th className="w-[14%] py-3 font-semibold">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <ProductRow
                categories={categories}
                categoryName={product.categoryId ? categoriesById.get(product.categoryId) ?? "Không rõ" : "Không danh mục"}
                key={product.id}
                product={product}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ProductRow({
  categories,
  categoryName,
  product,
}: Readonly<{
  categories: Category[];
  categoryName: string;
  product: Product;
}>) {
  return (
    <tr className="border-b align-top last:border-0" style={{ borderColor: ROW_BORDER }}>
      <td className="py-4 pr-3">
        <div className="flex min-w-0 items-center gap-3">
          <ProductThumb product={product} />
          <div className="min-w-0">
            <p className="truncate font-semibold" style={{ color: "#111827" }}>{product.name}</p>
            <p className="truncate text-xs" style={{ color: TEXT_MUTED }}>{product.sku}</p>
            {product.shortDescription ? <p className="mt-1 truncate text-xs" style={{ color: TEXT_MUTED }}>{product.shortDescription}</p> : null}
          </div>
        </div>
      </td>
      <td className="truncate py-4 pr-3" style={{ color: "#6b7280" }}>{categoryName}</td>
      <td className="truncate py-4 pr-3 font-semibold" style={{ color: "#111827" }}>{formatAdminMoney(product.price)}</td>
      <td className="py-4 pr-3" style={{ color: "#374151" }}>{product.stockQuantity}</td>
      <td className="py-4 pr-3">
        <AdminStatusBadge>{product.status}</AdminStatusBadge>
      </td>
      <td className="py-4">
        <div className="flex flex-wrap gap-2">
          <ProductModal
            subtitle="Sửa sản phẩm"
            title={product.name}
            triggerClassName="inline-flex h-9 min-w-16 items-center justify-center rounded-lg border px-3 text-xs font-semibold hover:bg-gray-50"
            triggerLabel="Sửa"
            triggerStyle={{ borderColor: BORDER, color: "#374151" }}
          >
            <ProductForm action={updateProductAction} categories={categories} product={product} submitLabel="Lưu thay đổi" />
          </ProductModal>
          <ProductModal
            size="compact"
            subtitle="Xóa sản phẩm"
            title="Xóa sản phẩm"
            triggerClassName="inline-flex h-9 min-w-16 items-center justify-center rounded-lg border px-3 text-xs font-semibold hover:bg-red-50"
            triggerLabel="Xóa"
            triggerStyle={{ borderColor: BORDER, color: "#dc2626" }}
          >
            <p className="mt-4 text-sm" style={{ color: "#6b7280" }}>
              Bạn chắc chắn muốn xóa sản phẩm <span className="font-semibold" style={{ color: "#111827" }}>{product.name}</span>?
            </p>
            <form action={deleteProductAction} className="mt-5 flex justify-end">
              <input name="id" type="hidden" value={product.id} />
              <button className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg bg-red-600 px-5 text-sm font-semibold text-white">
                Xóa sản phẩm
              </button>
            </form>
          </ProductModal>
        </div>
      </td>
    </tr>
  );
}
