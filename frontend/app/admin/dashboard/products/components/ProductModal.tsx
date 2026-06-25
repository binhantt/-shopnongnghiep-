"use client";

import type { ReactNode } from "react";
import { useRef } from "react";

const BORDER = "#e5e7eb";

export function ProductModal({
  children,
  size = "wide",
  subtitle,
  title,
  triggerClassName,
  triggerLabel,
  triggerStyle,
}: Readonly<{
  children: ReactNode;
  size?: "compact" | "wide";
  subtitle: string;
  title: string;
  triggerClassName: string;
  triggerLabel: string;
  triggerStyle?: React.CSSProperties;
}>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const widthClass = size === "compact" ? "w-[min(560px,calc(100vw-24px))]" : "w-[min(1480px,calc(100vw-24px))]";
  const openModal = () => {
    dialogRef.current?.showModal();
    document.documentElement.classList.add("overflow-hidden");
    document.body.style.overflow = "hidden";
  };
  const closeModal = () => {
    dialogRef.current?.close();
    document.documentElement.classList.remove("overflow-hidden");
    document.body.style.overflow = "";
  };

  return (
    <>
      <button className={triggerClassName} onClick={openModal} style={triggerStyle} type="button">
        {triggerLabel}
      </button>
      <dialog
        className={`m-auto ${widthClass} overflow-hidden rounded-lg border p-0 shadow-2xl backdrop:bg-black/60`}
        onCancel={closeModal}
        onClose={() => {
          document.documentElement.classList.remove("overflow-hidden");
          document.body.style.overflow = "";
        }}
        ref={dialogRef}
        style={{ backgroundColor: "#ffffff", borderColor: BORDER, color: "#111827", maxHeight: "calc(100dvh - 40px)" }}
      >
        <div className="flex max-h-[80vh] min-h-0 flex-col overflow-hidden" onClick={(event) => event.stopPropagation()}>
          <div className="flex shrink-0 items-start justify-between gap-4 border-b px-4 py-2.5" style={{ borderColor: BORDER }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: "#16a34a" }}>
                {subtitle}
              </p>
              <h3 className="text-lg font-semibold" style={{ color: "#111827" }}>{title}</h3>
            </div>
            <button
              className="grid size-9 place-items-center rounded-lg text-lg font-semibold hover:bg-gray-100"
              onClick={closeModal}
              style={{ color: "#6b7280" }}
              type="button"
            >
              x
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3">{children}</div>
        </div>
      </dialog>
    </>
  );
}
