import type { ReactNode } from "react";

const BORDER = "#e5e7eb";
const INPUT_BORDER = "#d1d5db";
const TEXT_MUTED = "#9ca3af";
const INPUT_BG = "#ffffff";

export function FormGroup({
  children,
  columns = "grid-cols-1",
  title,
}: Readonly<{ children: ReactNode; columns?: string; title: string }>) {
  return (
    <section className="min-w-0 rounded-lg border bg-white p-2.5" style={{ borderColor: BORDER }}>
      <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
      <div className={`mt-2 grid gap-2 ${columns}`}>{children}</div>
    </section>
  );
}

export function Field({
  className = "",
  hint,
  label,
  name,
  required,
  type = "text",
  value,
}: Readonly<{
  className?: string;
  hint?: string;
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  value?: number | string | null;
}>) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs font-semibold text-gray-500">{label}</span>
      {hint ? <span className="mt-1 block text-xs text-gray-400">{hint}</span> : null}
      <input
        className="mt-1 h-8 w-full rounded-lg border bg-white border border-gray-200 px-3 text-sm outline-none"
        defaultValue={value ?? ""}
        name={name}
        required={required}
        step={type === "number" ? "1" : undefined}
        style={{ borderColor: INPUT_BORDER }}
        type={type}
      />
    </label>
  );
}

export function TextArea({
  className = "",
  hint,
  label,
  name,
  value,
}: Readonly<{
  className?: string;
  hint?: string;
  label: string;
  name: string;
  value?: string | null;
}>) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs font-semibold text-gray-500">{label}</span>
      {hint ? <span className="mt-0.5 block text-xs text-gray-400">{hint}</span> : null}
      <textarea
        className="mt-1 h-10 w-full resize-none rounded-lg border bg-white border border-gray-200 px-3 py-1.5 text-sm outline-none"
        defaultValue={value ?? ""}
        name={name}
        style={{ borderColor: INPUT_BORDER }}
      />
    </label>
  );
}

export function FileField({
  className = "",
  hint,
  label,
  name,
}: Readonly<{
  className?: string;
  hint?: string;
  label: string;
  name: string;
}>) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs font-semibold text-gray-500">{label}</span>
      {hint ? <span className="mt-0.5 block text-xs text-gray-400">{hint}</span> : null}
      <input
        accept="image/*"
        className="mt-1 w-full rounded-lg border bg-white border border-gray-200 px-3 py-1.5 text-sm outline-none file:mr-4 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-gray-700"
        multiple
        name={name}
        style={{ borderColor: INPUT_BORDER }}
        type="file"
      />
    </label>
  );
}
