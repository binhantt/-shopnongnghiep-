"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";

const SEARCH_DELAY_MS = 5000;

function getSearchHref(pathname: string, searchParamsText: string, nextValue: string): string {
  const params = new URLSearchParams(searchParamsText);
  const nextQuery = nextValue.trim();

  if (nextQuery) {
    params.set("q", nextQuery);
  } else {
    params.delete("q");
  }

  params.delete("offset");
  params.delete("status");

  const queryString = params.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}

export function AdminSearchBox({
  embedded = false,
  initialQuery = "",
  placeholder,
}: Readonly<{
  embedded?: boolean;
  initialQuery?: string;
  placeholder: string;
}>) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsText = useMemo(() => searchParams.toString(), [searchParams]);
  const [value, setValue] = useState(initialQuery);

  useEffect(() => {
    if (value.trim() === initialQuery.trim()) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      router.replace(getSearchHref(pathname, searchParamsText, value), { scroll: false });
    }, SEARCH_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [initialQuery, pathname, router, searchParamsText, value]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    router.replace(getSearchHref(pathname, searchParamsText, value), { scroll: false });
  }

  const isWaiting = value.trim() !== initialQuery.trim();

  return (
    <form
      className={`grid gap-2 ${embedded ? "" : "rounded-xl border p-4 shadow-sm"}`}
      onSubmit={handleSubmit}
      style={
        embedded
          ? undefined
          : {
              backgroundColor: "#ffffff",
              borderColor: "#e5e7eb",
            }
      }
    >
      <span
        className="text-xs font-semibold uppercase tracking-wider"
        style={{ color: "#16a34a" }}
      >
        Tìm kiếm
      </span>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_168px] sm:items-center">
        <label className="min-w-0">
          <span className="sr-only">Tìm kiếm</span>
          <input
            className="h-11 w-full rounded-lg border px-3 text-sm outline-none transition-colors focus:border-[#16a34a]"
            style={{
              backgroundColor: "#f9fafb",
              borderColor: "#e5e7eb",
              color: "#111827",
            }}
            name="q"
            onChange={(event) => setValue(event.target.value)}
            placeholder={placeholder}
            type="search"
            value={value}
          />
        </label>
        <button
          className="inline-flex h-11 w-full items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "#16a34a" }}
        >
          Tìm ngay
        </button>
      </div>
      {isWaiting ? (
        <p className="text-xs font-semibold" style={{ color: "#9ca3af" }}>
          Tự động tìm sau 5 giây
        </p>
      ) : null}
    </form>
  );
}
