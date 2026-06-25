import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center bg-white text-gray-900 dark:bg-[var(--shop-bg)] dark:text-[var(--shop-text)]">
      <h1 className="text-[clamp(80px,20vw,160px)] font-extrabold leading-none tracking-tighter text-green-600 opacity-30">
        404
      </h1>

      <div className="mx-auto my-5 h-0.5 w-14 rounded-full bg-green-600 opacity-40" />

      <h2 className="text-[clamp(20px,4vw,28px)] font-semibold text-gray-900 dark:text-[var(--shop-text)]">
        Trang không tìm thấy
      </h2>
      <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-gray-400 dark:text-[var(--shop-muted)]">
        Trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
        Kiểm tra lại đường dẫn hoặc quay về trang chủ.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          className="inline-flex h-11 items-center justify-center rounded-xl bg-green-600 px-6 text-sm font-semibold text-white no-underline transition-colors hover:bg-green-700"
          href="/"
        >
          Về trang chủ
        </Link>
      </div>
    </main>
  );
}
