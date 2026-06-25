import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import type { HeroContent } from "@/features/hero/types";
import { ServerApiError, serverApiRequest } from "@/shared/api/server-api";
import { updateHeroAction } from "./actions";
import { HeroForm } from "./components/HeroForm";

type AdminHeroPageProps = {
  searchParams?: Promise<{
    status?: string;
  }>;
};

const fallbackHero: HeroContent = {
  actions: [
    { href: "#products", label: "Mua ngay", variant: "primary" },
    { href: "#organic", label: "Tìm hiểu thêm", variant: "secondary" },
  ],
  description: "Nội dung hero backend hiện không được dùng trên giao diện user mới.",
  eyebrow: "Hero backend",
  imageUrl: null,
  title: "Hero backend đang tách khỏi trang chủ user",
};

async function getHero(): Promise<HeroContent> {
  try {
    return await serverApiRequest<HeroContent>("/storefront/hero");
  } catch (error) {
    if (error instanceof ServerApiError && [403, 404].includes(error.status)) {
      return fallbackHero;
    }
    throw error;
  }
}

export default async function AdminHeroPage({ searchParams }: Readonly<AdminHeroPageProps>) {
  const resolvedSearchParams = await searchParams;
  const hero = await getHero();

  return (
    <AdminTableShell subtitle="Hero backend" title="Quản lý hero">
      <div className="grid gap-5">
        <AdminFlash status={resolvedSearchParams?.status} />

        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div>
              <p className="text-xs font-semibold uppercase text-green-600">
                Dữ liệu hero backend
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-gray-900">Nội dung hero trong API</h2>
              <p className="mt-2 text-sm text-gray-500">
                Trang chủ user đang dùng hero thiết kế riêng. Trang này chỉ để xem và cập nhật dữ liệu hero backend.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-3">
              <p className="text-xs font-semibold uppercase text-gray-500">Nút hiện có</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {hero.actions.map((action) => (
                  <AdminStatusBadge key={`${action.variant}-${action.href}`} tone="accent">
                    {action.label}
                  </AdminStatusBadge>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-5 border-t border-gray-200 p-5 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div>
              <div
                className="h-56 rounded-lg border border-gray-200 bg-white bg-cover bg-center"
                role="img"
                style={{ backgroundImage: hero.imageUrl ? `url(${hero.imageUrl})` : undefined }}
              />
              <h3 className="mt-4 text-xl font-semibold text-gray-900">{hero.title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">{hero.description}</p>
            </div>
            <HeroForm action={updateHeroAction} hero={hero} />
          </div>
        </section>
      </div>
    </AdminTableShell>
  );
}
