import type { ReactNode } from "react";

export function AdminMetricCard({
  label,
  value,
  helper,
}: Readonly<{
  helper?: ReactNode;
  label: string;
  value: ReactNode;
}>) {
  return (
    <article
      className="relative min-w-0 overflow-hidden rounded-xl border transition-shadow hover:shadow-lg hover:shadow-gray-200/50"
      style={{
        backgroundColor: "#ffffff",
        borderColor: "#e5e7eb",
      }}
    >
      {/* Top accent bar */}
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: "#16a34a" }}
      />

      <div className="p-5 pt-6">
        <p
          className="truncate text-xs font-semibold uppercase tracking-wider"
          style={{ color: "#6b7280" }}
        >
          {label}
        </p>
        <p className="mt-2 text-3xl font-bold tracking-tight" style={{ color: "#111827" }}>
          {value}
        </p>
        {helper ? (
          <p className="mt-2 text-sm" style={{ color: "#6b7280" }}>
            {helper}
          </p>
        ) : null}
      </div>
    </article>
  );
}
