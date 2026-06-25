"use client";

import type { Category } from "@/features/categories/types";
import { getAssetUrl } from "@/shared/api/asset-url";
import type { FormEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const INPUT_BORDER = "#d1d5db";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const INPUT_BG = "#ffffff";

export function CategoryForm({
  action,
  category,
  categories,
  submitLabel,
}: Readonly<{
  action: (formData: FormData) => Promise<void>;
  category?: Category;
  categories: Category[];
  submitLabel: string;
}>) {
  const tone = typeof category?.attributes.tone === "string" ? category.attributes.tone : "";
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(1);
  const [canSave, setCanSave] = useState(false);
  const goToNextStep = () => {
    if (!formRef.current?.reportValidity()) {
      return;
    }
    setCanSave(false);
    setStep((currentStep) => Math.min(3, currentStep + 1));
  };
  const goToPreviousStep = () => {
    setCanSave(false);
    setStep((currentStep) => Math.max(1, currentStep - 1));
  };

  useEffect(() => {
    if (step !== 3) return;
    const timeoutId = window.setTimeout(() => setCanSave(true), 700);
    return () => window.clearTimeout(timeoutId);
  }, [step]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const isSaveAction = submitter?.name === "saveCategory";
    if (step < 3 || !isSaveAction) {
      event.preventDefault();
      if (step < 3) goToNextStep();
    }
  }

  return (
    <form className="mt-3 grid gap-3" encType="multipart/form-data" onSubmit={handleSubmit} ref={formRef}>
      {category ? <input name="id" type="hidden" value={category.id} /> : null}
      <div className="grid gap-2 sm:grid-cols-3">
        <StepTab active={step === 1} label="1. Thông tin" />
        <StepTab active={step === 2} label="2. Hiển thị" />
        <StepTab active={step === 3} label="3. Ảnh và mô tả" />
      </div>

      <div className="grid gap-3">
        <div className={step === 1 ? "block" : "hidden"}>
          <StepCard title="1. Thông tin">
            <div className="mt-2 grid gap-2">
              <Field label="Tên danh mục" name="name" required={step === 1} value={category?.name} />
              <Field label="Slug" name="slug" value={category?.slug} />
              <label className="block">
                <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>Danh mục cha</span>
                <select
                  className="mt-1.5 h-9 w-full rounded-lg border px-3 text-sm outline-none text-gray-900"
                  defaultValue={category?.parentId ?? ""}
                  name="parentId"
                  style={{ backgroundColor: INPUT_BG, borderColor: INPUT_BORDER }}
                >
                  <option value="">Không danh mục cha</option>
                  {categories.filter((item) => item.id !== category?.id).map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </label>
            </div>
          </StepCard>
        </div>

        <div className={step === 2 ? "block" : "hidden"}>
          <StepCard title="2. Hiển thị">
            <div className="mt-2 grid gap-2">
              <Field label="Thứ tự sắp xếp" name="sortOrder" type="number" value={category?.sortOrder} />
              <label className="block">
                <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>Trạng thái</span>
                <select
                  className="mt-1.5 h-9 w-full rounded-lg border px-3 text-sm outline-none text-gray-900"
                  defaultValue={category?.isActive === false ? "false" : "true"}
                  name="isActive"
                  style={{ backgroundColor: INPUT_BG, borderColor: INPUT_BORDER }}
                >
                  <option value="true">Đang hiển thị</option>
                  <option value="false">Đang ẩn</option>
                </select>
              </label>
              <Field label="Tone/nhãn màu" name="tone" value={tone} />
            </div>
          </StepCard>
        </div>

        <div className={step === 3 ? "block" : "hidden"}>
          <StepCard title="3. Ảnh và mô tả">
            <div className="mt-2 grid gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
              <div className="grid gap-2">
                {category?.imageUrl ? (
                  <CurrentImage imageUrl={category.imageUrl} name={category.name} />
                ) : (
                  <div className="grid h-28 place-items-center rounded-lg border text-xs font-semibold" style={{ backgroundColor: INPUT_BG, borderColor: BORDER, color: TEXT_MUTED }}>
                    Chưa có ảnh
                  </div>
                )}
                <FileField hint="Chọn file ảnh để backend upload và lưu URL danh mục." label="Upload ảnh danh mục" name="imageFile" />
              </div>
              <div className="grid gap-2">
                <Field label="Image URL danh mục" name="imageUrl" value={category?.imageUrl ?? ""} />
                <label className="block">
                  <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>Mô tả danh mục</span>
                  <textarea
                    className="mt-1 h-28 w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none text-gray-900"
                    defaultValue={category?.description ?? ""}
                    name="description"
                    style={{ backgroundColor: INPUT_BG, borderColor: INPUT_BORDER }}
                  />
                </label>
            </div>
          </div>
          </StepCard>
        </div>
      </div>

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
            style={{ backgroundColor: "#16a34a" }}
            type="button"
          >
            Tiếp tục
          </button>
        ) : (
          <button
            formAction={action}
            className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!canSave}
            name="saveCategory"
            style={{ backgroundColor: "#16a34a" }}
            type="submit"
          >
            {canSave ? submitLabel : "Kiểm tra lại"}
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
        backgroundColor: active ? "#f0fdf4" : CARD_BG,
        borderColor: active ? ACCENT : BORDER,
        color: active ? ACCENT : TEXT_MUTED,
      }}
    >
      {label}
    </div>
  );
}

function StepCard({ children, title }: Readonly<{ children: ReactNode; title: string }>) {
  return (
    <section className="min-w-0 rounded-lg border p-3" style={{ backgroundColor: "#ffffff", borderColor: BORDER }}>
      <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
      {children}
    </section>
  );
}

function CurrentImage({ imageUrl, name }: Readonly<{ imageUrl: string; name: string }>) {
  return (
    <div>
      <div aria-label={name} className="h-28 rounded-lg border bg-cover bg-center" role="img"
        style={{ backgroundImage: `url(${getAssetUrl(imageUrl)})`, borderColor: BORDER }} />
    </div>
  );
}

function Field({ className = "", label, name, required, type = "text", value }: Readonly<{
  label: string; className?: string; name: string; required?: boolean; type?: string; value?: number | string | null;
}>) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>{label}</span>
      <input
        className="mt-1 h-9 w-full rounded-lg border px-3 text-sm outline-none text-gray-900"
        defaultValue={value ?? ""}
        name={name}
        required={required}
        step={type === "number" ? "1" : undefined}
        style={{ backgroundColor: INPUT_BG, borderColor: INPUT_BORDER }}
        type={type}
      />
    </label>
  );
}

function FileField({ hint, label, name }: Readonly<{ hint?: string; label: string; name: string }>) {
  return (
    <label className="block">
      <span className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>{label}</span>
      <input
        accept="image/*"
        className="mt-1 block w-full rounded-lg border px-3 py-1.5 text-sm outline-none text-gray-900 file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-gray-700"
        name={name}
        style={{ backgroundColor: INPUT_BG, borderColor: INPUT_BORDER }}
        type="file"
      />
      {hint ? <span className="mt-1 block text-xs" style={{ color: TEXT_MUTED }}>{hint}</span> : null}
    </label>
  );
}
