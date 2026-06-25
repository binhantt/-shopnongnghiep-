"use client";

import type { AdminUser } from "@/features/admin/types";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const INPUT_BORDER = "#d1d5db";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const INPUT_BG = "#ffffff";

export function UserForm({
  action,
  submitLabel,
  user,
}: Readonly<{
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
  user: AdminUser;
}>) {
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(1);
  const [canSave, setCanSave] = useState(false);
  const goToNextStep = () => {
    if (!formRef.current?.reportValidity()) {
      return;
    }

    setCanSave(false);
    setStep(2);
  };
  const goToPreviousStep = () => {
    setCanSave(false);
    setStep(1);
  };

  useEffect(() => {
    if (step !== 2) {
      return;
    }

    const timeoutId = window.setTimeout(() => setCanSave(true), 700);
    return () => window.clearTimeout(timeoutId);
  }, [step]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    if (step < 2 || !canSave) {
      event.preventDefault();
      if (step < 2) {
        goToNextStep();
      }
    }
  }

  return (
    <form action={action} className="mt-3 grid min-w-0 gap-3" onSubmit={handleSubmit} ref={formRef}>
      <input name="id" type="hidden" value={user.id} />
      <div className="grid gap-2 sm:grid-cols-2">
        <StepTab active={step === 1} label="1. Tài khoản" />
        <StepTab active={step === 2} label="2. Liên hệ" />
      </div>

      <section className={step === 1 ? "min-w-0 rounded-lg border bg-white p-3" : "hidden"} style={{ borderColor: BORDER }}>
        <h4 className="text-sm font-semibold">1. Thông tin tài khoản</h4>
        <div className="mt-2 grid min-w-0 gap-2 md:grid-cols-2">
          <Field label="Họ tên" name="fullName" required={step === 1} value={user.fullName} />
          <Field label="Email" name="email" required={step === 1} type="email" value={user.email} />
          <ReadOnlyField label="Kiểu đăng nhập" value={user.provider === "google" ? "Google" : "Email"} />
          <ReadOnlyField label="Trạng thái" value={user.isActive ? "Đang hoạt động" : "Đã khóa"} />
        </div>
      </section>

      <section className={step === 2 ? "min-w-0 rounded-lg border bg-white p-3" : "hidden"} style={{ borderColor: BORDER }}>
        <h4 className="text-sm font-semibold">2. Thông tin liên hệ</h4>
        <div className="mt-2 grid min-w-0 gap-2 md:grid-cols-2">
          <Field label="Số điện thoại" name="phone" value={getAttr(user, "phone")} />
          <Field label="Tỉnh/Thành phố" name="province" value={getAttr(user, "province")} />
          <Field label="Quận/Huyện" name="district" value={getAttr(user, "district")} />
          <Field label="Phường/Xã" name="ward" value={getAttr(user, "ward")} />
          <Field className="md:col-span-2" label="Địa chỉ" name="address" value={getAttr(user, "address")} />
          <Field className="md:col-span-2" label="Địa chỉ giao hàng" name="shippingAddress" value={getAttr(user, "shippingAddress")} />
        </div>
      </section>

      <div className="flex justify-between gap-3 border-t pt-3" style={{ borderColor: BORDER }}>
        <button
          className="inline-flex h-10 min-w-28 items-center justify-center rounded-lg border px-5 text-sm font-semibold text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={step === 1}
          onClick={goToPreviousStep}
          style={{ borderColor: BORDER }}
          type="button"
        >
          Quay lại
        </button>
        {step < 2 ? (
          <button
            className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white"
            onClick={goToNextStep}
            type="button"
          >
            Tiếp tục
          </button>
        ) : (
          <button
            className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!canSave}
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
        backgroundColor: active ? CARD_BG : "#f9fafb",
        borderColor: active ? ACCENT : BORDER,
        color: active ? ACCENT : TEXT_MUTED,
      }}
    >
      {label}
    </div>
  );
}

function Field({
  className = "",
  label,
  name,
  required,
  type = "text",
  value,
}: Readonly<{
  className?: string;
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  value?: string;
}>) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="text-sm font-semibold text-gray-500">{label}</span>
      <input
        className="mt-1 h-9 w-full min-w-0 rounded-lg border bg-white border border-gray-200 px-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
        defaultValue={value ?? ""}
        name={name}
        required={required}
        style={{ borderColor: INPUT_BORDER }}
        type={type}
      />
    </label>
  );
}

function ReadOnlyField({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div>
      <span className="text-sm font-semibold text-gray-500">{label}</span>
      <div className="mt-1 flex h-9 w-full min-w-0 items-center overflow-hidden rounded-lg border bg-white border border-gray-200 px-3 text-sm text-gray-400" style={{ borderColor: INPUT_BORDER }}>
        <span className="truncate">{value}</span>
      </div>
    </div>
  );
}

function getAttr(user: AdminUser, key: string): string {
  const value = user.attributes[key];
  return typeof value === "string" ? value : "";
}
