import Link from "next/link";

const links = [
  { href: "/#categories", label: "Danh mục" },
  { href: "/#products", label: "Sản phẩm" },
  { href: "/profile", label: "Tài khoản" },
];

export function StorefrontFooter() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-[var(--shop-border)] dark:bg-[var(--shop-surface)]">
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Link className="flex items-center gap-3" href="/">
            <div className="grid size-11 place-items-center rounded-lg bg-green-100 text-lg font-bold text-green-700 dark:bg-green-950 dark:text-green-400">
              GH
            </div>
            <div>
              <p className="text-lg font-semibold leading-5 text-gray-900 dark:text-[var(--shop-text)]">GreenHarvest</p>
              <p className="text-xs text-gray-500 dark:text-[var(--shop-muted)]">Organic marketplace</p>
            </div>
          </Link>
          <p className="mt-4 max-w-md text-sm leading-6 text-gray-500 dark:text-[var(--shop-muted)]">
            Kết nối nông trại hữu cơ với gia đình thành thị, đóng gói cẩn thận và giao tươi trong khu vực hỗ trợ.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase text-gray-700 dark:text-[var(--shop-text)]">Liên kết</h2>
          <nav className="mt-4 grid gap-3 text-sm text-gray-500 dark:text-[var(--shop-muted)]">
            {links.map((item) => (
              <Link className="transition-colors hover:text-green-600" href={item.href} key={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase text-gray-700 dark:text-[var(--shop-text)]">Hỗ trợ</h2>
          <div className="mt-4 grid gap-3 text-sm text-gray-500 dark:text-[var(--shop-muted)]">
            <p>Giao hàng nhanh trong khu vực hỗ trợ</p>
            <p>Đổi trả khi sản phẩm lỗi hoặc sai thông tin</p>
            <p>Tư vấn chọn nông sản theo bữa ăn và nhu cầu gia đình</p>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 dark:border-[var(--shop-border)]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-gray-400 dark:text-[var(--shop-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>2026 GreenHarvest</p>
          <p>Nông sản hữu cơ tươi mới mỗi ngày</p>
        </div>
      </div>
    </footer>
  );
}
