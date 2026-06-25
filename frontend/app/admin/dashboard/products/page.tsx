import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import type { Category } from "@/features/categories/types";
import type { Product } from "@/features/products/types";
import { serverApiRequest } from "@/shared/api/server-api";
import { ProductTable } from "./components/ProductTable";
import { ProductWorkspace } from "./components/ProductWorkspace";

type AdminProductsPageProps = {
  searchParams?: Promise<{
    q?: string;
    categoryId?: string;
    status?: string;
  }>;
};

export default async function AdminProductsPage({ searchParams }: Readonly<AdminProductsPageProps>) {
  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams?.q?.trim() ?? "";
  const categoryId = resolvedSearchParams?.categoryId?.trim() ?? "";

  const params = new URLSearchParams({ limit: "100", include: "images,detail" });
  if (searchQuery) params.set("q", searchQuery);
  if (categoryId) params.set("categoryId", categoryId);

  const [products, categories] = await Promise.all([
    serverApiRequest<Product[]>(`/products?${params.toString()}`),
    serverApiRequest<Category[]>("/categories?limit=100"),
  ]);

  const currentCategory = categoryId
    ? categories.find((c) => c.id === categoryId)
    : null;

  return (
    <AdminTableShell
      subtitle={currentCategory ? `Danh mục: ${currentCategory.name}` : "Danh mục"}
      title={currentCategory ? `Sản phẩm: ${currentCategory.name}` : "Sản phẩm"}
    >
      <div className="grid min-w-0 gap-5">
        <AdminFlash status={resolvedSearchParams?.status} />
        <ProductWorkspace categories={categories} products={products} />
        <ProductTable categories={categories} initialQuery={searchQuery} products={products} />
      </div>
    </AdminTableShell>
  );
}
