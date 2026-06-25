"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { HeroContent } from "@/features/hero/types";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const INPUT_BORDER = "#e5e7eb";
const TEXT_MUTED = "#6b7280";
const ACCENT = "#16a34a";
const INPUT_BG = "#f9fafb";

export function HeroForm({
  action,
  hero,
}: Readonly<{
  action: (formData: FormData) => Promise<void>;
  hero: HeroContent;
}>) {
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(1);
  const [canSave, setCanSave] = useState(false);
  const primaryAction = hero.actions.find((item) => item.variant === "primary") ?? hero.actions[0];
  const secondaryAction = hero.actions.find((item) => item.variant === "secondary") ?? hero.actions[1];

  const goToNextStep = () => {
    if (!formRef.current?.reportValidity()) return;
    setCanSave(false);
    setStep((value) => Math.min(3, value + 1));
  };

  const goToPreviousStep = () => {
    setCanSave(false);
    setStep((value) => Math.max(1, value - 1));
  };

  useEffect(() => {
    if (step !== 3) return;
    const timeoutId = window.setTimeout(() => setCanSave(true), 700);
    return () => window.clearTimeout(timeoutId);
  }, [step]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    if (step < 3) {
      event.preventDefault();
      goToNextStep();
    }
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit} ref={formRef}>
      <div className="grid gap-2 sm:grid-cols-3">
        <StepTab active={step === 1} label="1. Nội dung" />
        <StepTab active={step === 2} label="2. Hình ảnh" />
        <StepTab active={step === 3} label="3. Nút bấm" />
      </div>

      <section className={step === 1 ? "grid gap-3 rounded-lg border p-3" : "hidden"} style={{ backgroundColor: INPUT_BG, borderColor: BORDER }}>
        <h4 className="text-sm font-semibold" style={{ color: "#111827" }}>1. Nội dung hero backend</h4>
        <div className="grid gap-3 lg:grid-cols-2">
          <Field label="Dòng nhỏ" name="eyebrow" required={step === 1} value={hero.eyebrow} />
          <Field label="Tiêu đề" name="title" required={step === 1} value={hero.title} />
          <TextArea className="lg:col-span-2" label="Mô tả" name="description" required={step === 1} value={hero.description} />
        </div>
      </section>

      <section className={step === 2 ? "grid gap-3 rounded-lg border p-3" : "hidden"} style={{ backgroundColor: INPUT_BG, borderColor: BORDER }}>
        <h4 className="text-sm font-semibold" style={{ color: "#111827" }}>2. Hình ảnh hero backend</h4>
        <div className="grid gap-3 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div
            className="h-40 rounded-lg border bg-cover bg-center"
            role="img"
            style={{ backgroundColor: CARD_BG, backgroundImage: hero.imageUrl ? `url(${hero.imageUrl})` : undefined, borderColor: BORDER }}
          />
          <Field label="URL hình ảnh" name="imageUrl" value={hero.imageUrl ?? ""} />
        </div>
      </section>

      <section className={step === 3 ? "grid gap-3 rounded-lg border p-3" : "hidden"} style={{ backgroundColor: INPUT_BG, borderColor: BORDER }}>
        <h4 className="text-sm font-semibold" style={{ color: "#111827" }}>3. Nút CTA</h4>
        <div className="grid gap-3 lg:grid-cols-2">
          <Field label="Nút chính" name="primaryLabel" required={step === 3} value={primaryAction?.label ?? "Mua ngay"} />
          <Field label="Link nút chính" name="primaryHref" required={step === 3} value={primaryAction?.href ?? "#products"} />
          <Field label="Nút phụ" name="secondaryLabel" required={step === 3} value={secondaryAction?.label ?? "Tìm hiểu thêm"} />
          <Field label="Link nút phụ" name="secondaryHref" required={step === 3} value={secondaryAction?.href ?? "#organic"} />
        </div>
      </section>

      <div className="flex justify-between gap-3 border-t pt-3" style={{ borderColor: BORDER }}>
        <button
          className="inline-flex h-10 min-w-28 items-center justify-center rounded-lg border px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
          style={{ borderColor: BORDER, color: TEXT_MUTED }}
          disabled={step === 1}
          onClick={goToPreviousStep}
          type="button"
        >
          Quay lại
        </button>
        {step < 3 ? (
          <button
            className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white"
            onClick={goToNextStep}
            style={{ backgroundColor: ACCENT }}
            type="button"
          >
            Tiếp tục
          </button>
        ) : (
          <button
            className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!canSave}
            formAction={action}
            style={{ backgroundColor: ACCENT }}
            type="submit"
          >
            {canSave ? "Lưu hero" : "Kiểm tra lại"}
          </button>
        )}
      </div>
    </form>
  );
}

function StepTab({ active, label }: Readonly<{ active: boolean; label: string }>) {
  return (
    <div
      className="rounded-lg border px-3 py-2 text-center text-xs font-semibold uppercase"
      style={{
        backgroundColor: active ? "rgba(217,242,208,0.12)" : CARD_BG,
        borderColor: active ? ACCENT : BORDER,
        color: active ? ACCENT : TEXT_MUTED,
      }}
    >
      {label}
    </div>
  );
}

function Field({
  label,
  name,
  required,
  value,
}: Readonly<{
  label: string;
  name: string;
  required?: boolean;
  value?: string;
}>) {
  return (
    <label className="block">
      <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>{label}</span>
      <input
        className="mt-1 h-10 w-full rounded-lg border px-3 text-sm outline-none"
        defaultValue={value ?? ""}
        name={name}
        required={required}
        style={{ backgroundColor: "#ffffff", borderColor: INPUT_BORDER, color: "#111827" }}
      />
    </label>
  );
}

function TextArea({
  className = "",
  label,
  name,
  required,
  value,
}: Readonly<{
  className?: string;
  label: string;
  name: string;
  required?: boolean;
  value?: string;
}>) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>{label}</span>
      <textarea
        className="mt-1 min-h-28 w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none"
        defaultValue={value ?? ""}
        name={name}
        required={required}
        style={{ backgroundColor: "#ffffff", borderColor: INPUT_BORDER, color: "#111827" }}
      />
    </label>
  );
}
