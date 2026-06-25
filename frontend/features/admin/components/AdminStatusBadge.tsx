import type { ReactNode } from "react";

type Tone = "accent" | "amber" | "success" | "neutral";

const toneStyle: Record<Tone, { backgroundColor: string; color: string }> = {
  accent: { backgroundColor: "#f0fdf4", color: "#16a34a" },
  amber: { backgroundColor: "#fffbeb", color: "#d97706" },
  neutral: { backgroundColor: "#f3f4f6", color: "#6b7280" },
  success: { backgroundColor: "#f0fdf4", color: "#16a34a" },
};

export function AdminStatusBadge({
  children,
  tone = "neutral",
}: Readonly<{
  children: ReactNode;
  tone?: Tone;
}>) {
  return (
    <span
      className="inline-flex rounded-md px-2 py-1 text-xs font-semibold"
      style={toneStyle[tone]}
    >
      {children}
    </span>
  );
}
