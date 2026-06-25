import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminSearchBox } from "@/features/admin/components/AdminSearchBox";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const ROW_BORDER = "#e5e7eb";
import type { Category } from "@/features/categories/types";
import { getAssetUrl } from "@/shared/api/asset-url";
import { serverApiRequest } from "@/shared/api/server-api";
import Link from "next/link";
import { createCategoryAction, deleteCategoryAction, updateCategoryAction } from "./actions";
import { CategoryForm } from "./components/CategoryForm";
import { CategoryModal } from "./components/CategoryModal";

type AdminCategoriesPageProps = {
  searchParams?: Promise<{
    q?: string;
    status?: string;
  }>;
};

export default async function AdminCategoriesPage({ searchParams }: Readonly<AdminCategoriesPageProps>) {
  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams?.q?.trim() ?? "";
  const categoriesPath = searchQuery
    ? `/categories?limit=100&q=${encodeURIComponent(searchQuery)}`
    : "/categories?limit=100";
  const categories = await serverApiRequest<Category[]>(categoriesPath);
  const allCategories = searchQuery ? await serverApiRequest<Category[]>("/categories?limit=100") : categories;
  const activeCategories = categories.filter((category) => category.isActive).length;
  const withImages = categories.filter((category) => category.imageUrl).length;

  return (
    <AdminTableShell subtitle="Danh mục" title="Quản lý danh mục">
      <div className="grid min-w-0 gap-5">
        <AdminFlash status={resolvedSearchParams?.status} />
        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div
            className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
            style={{ backgroundColor: CARD_BG }}
          >
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Workspace danh mục
              </p>
              <h2 className="mt-1 text-2xl font-semibold">Danh mục sản phẩm</h2>
              <p className="mt-2 text-sm text-gray-500">
                Quản lý tên, ảnh đại diện, mô tả và thứ tự hiển thị của danh mục.
              </p>
            </div>
            <CategoryModal
              subtitle="Tạo danh mục"
              title="Thêm danh mục mới"
              triggerClassName="inline-flex h-10 min-w-32 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white shadow-sm"
              triggerLabel="Thêm danh mục"
              triggerStyle={{ backgroundColor: ACCENT }}
            >
              <CategoryForm action={createCategoryAction} categories={allCategories} submitLabel="Tạo danh mục" />
            </CategoryModal>
          </div>
          <div className="grid border-t sm:grid-cols-3" style={{ borderColor: BORDER }}>
            <CategoryStat label="Tổng" value={categories.length} />
            <CategoryStat label="Đang hiển thị" value={activeCategories} />
            <CategoryStat label="Có ảnh" value={withImages} />
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="flex items-center justify-between gap-4 border-b p-5" style={{ borderColor: BORDER }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Quản lý
              </p>
              <h2 className="text-xl font-semibold">Danh sách danh mục</h2>
            </div>
            <AdminStatusBadge tone="accent">{categories.length} danh mục</AdminStatusBadge>
          </div>
          <div className="border-b p-5" style={{ borderColor: BORDER }}>
            <AdminSearchBox
              embedded
              initialQuery={searchQuery}
              key={searchQuery}
              placeholder="Tìm theo tên danh mục hoặc slug..."
            />
          </div>

          <div className="min-w-0 overflow-hidden px-5 pb-3">
            <table className="w-full table-fixed text-left text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: BORDER, color: TEXT_MUTED }}>
                  <th className="w-[36%] py-3 pr-3 font-semibold">Danh mục</th>
                  <th className="w-[26%] py-3 pr-3 font-semibold">Mô tả</th>
                  <th className="w-[10%] py-3 pr-3 font-semibold">Thứ tự</th>
                  <th className="w-[12%] py-3 pr-3 font-semibold">Trạng thái</th>
                  <th className="w-[16%] py-3 font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {categories.length > 0 ? (
                  categories.map((category) => (
                    <CategoryRow categories={allCategories} category={category} key={category.id} />
                  ))
                ) : (
                  <CategoryEmptyRow hasSearch={Boolean(searchQuery)} />
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminTableShell>
  );
}

function CategoryStat({ label, value }: Readonly<{ label: string; value: number }>) {
  return (
    <div className="border-b px-5 py-4 sm:border-r sm:last:border-r-0" style={{ borderColor: BORDER }}>
      <p className="text-xs font-semibold uppercase text-gray-400">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

function CategoryEmptyRow({ hasSearch }: Readonly<{ hasSearch: boolean }>) {
  return (
    <tr>
      <td className="py-10 text-center text-sm font-medium text-gray-400" colSpan={5}>
        {hasSearch ? "Không tồn tại danh mục này" : "Chưa có danh mục nào"}
      </td>
    </tr>
  );
}

function CategoryRow({
  categories,
  category,
}: Readonly<{
  categories: Category[];
  category: Category;
}>) {
  return (
    <tr className="border-b align-top last:border-0" style={{ borderColor: ROW_BORDER }}>
      <td className="py-4 pr-3">
        <div className="flex min-w-0 items-center gap-3">
          <CategoryThumb category={category} />
          <div className="min-w-0">
            <Link
              className="truncate font-semibold text-gray-900 hover:text-green-600 transition-colors"
              href={`/admin/dashboard/products?categoryId=${category.id}`}
            >
              {category.name}
            </Link>
            <p className="truncate text-xs text-gray-400">{category.slug}</p>
          </div>
        </div>
      </td>
      <td className="py-4 pr-3 text-gray-500">
        <p className="line-clamp-2">{category.description ?? "Chưa có mô tả"}</p>
      </td>
      <td className="py-4 pr-3">{category.sortOrder}</td>
      <td className="py-4 pr-3">
        <AdminStatusBadge tone={category.isActive ? "success" : "neutral"}>
          {category.isActive ? "Đang hiện" : "Đang ẩn"}
        </AdminStatusBadge>
      </td>
      <td className="py-4">
        <div className="flex flex-wrap gap-2">
          <CategoryModal
            subtitle="Sửa danh mục"
            title={category.name}
            triggerClassName="inline-flex h-9 min-w-16 items-center justify-center rounded-lg border px-3 text-xs font-semibold text-gray-700 hover:bg-white/5"
            triggerLabel="Sửa"
            triggerStyle={{ borderColor: BORDER }}
          >
            <CategoryForm action={updateCategoryAction} categories={categories} category={category} submitLabel="Lưu thay đổi" />
          </CategoryModal>
          <CategoryModal
            size="compact"
            subtitle="Xóa danh mục"
            title="Xóa danh mục"
            triggerClassName="inline-flex h-9 min-w-16 items-center justify-center rounded-lg border px-3 text-xs font-semibold text-red-300 hover:bg-white/5"
            triggerLabel="Xóa"
            triggerStyle={{ borderColor: BORDER }}
          >
            <p className="mt-4 text-sm text-gray-500">
              Bạn chắc chắn muốn xóa danh mục <span className="font-semibold text-gray-900">{category.name}</span>?
            </p>
            <form action={deleteCategoryAction} className="mt-5 flex justify-end">
              <input name="id" type="hidden" value={category.id} />
              <button className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg bg-red-700 px-5 text-sm font-semibold text-gray-900">
                Xóa danh mục
              </button>
            </form>
          </CategoryModal>
        </div>
      </td>
    </tr>
  );
}

function CategoryThumb({ category }: Readonly<{ category: Category }>) {
  return (
    <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-white">
      {category.imageUrl ? (
        <div
          aria-label={category.name}
          className="size-full bg-cover bg-center"
          role="img"
          style={{ backgroundImage: `url(${getAssetUrl(category.imageUrl)})` }}
        />
      ) : (
        <span className="text-lg font-semibold" style={{ color: ACCENT }}>
          {category.name.slice(0, 1).toUpperCase()}
        </span>
      )}
    </div>
  );
}
