"use client";

import { formatAdminMoney } from "@/features/admin/format";
import type { Category } from "@/features/categories/types";
import type { Product } from "@/features/products/types";
import { getAssetUrl } from "@/shared/api/asset-url";
import type { FormEvent } from "react";
import { useEffect, useRef, useState, useTransition } from "react";
import { deleteProductImageAction } from "../actions";
import { Field, FileField, FormGroup, TextArea } from "./ProductFields";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const INPUT_BORDER = "#d1d5db";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const BTN_BG = "#16a34a";
const INPUT_BG = "#ffffff";

const statuses = ["active", "draft", "hidden"];

export function ProductForm({
  action,
  categories,
  product,
  submitLabel,
}: Readonly<{
  action: (formData: FormData) => Promise<void>;
  categories: Category[];
  product?: Product;
  submitLabel: string;
}>) {
  const badge = typeof product?.attributes.badge === "string" ? product.attributes.badge : "";
  const imageUrls = product?.images?.map((image) => image.imageUrl).join("\n") ?? "";
  const priceInt = Math.round(Number(product?.price ?? 0) * 100);
  const extraDescriptions = getDescriptionBlocks(product);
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
    if (step !== 3) {
      return;
    }

    const timeoutId = window.setTimeout(() => setCanSave(true), 700);

    return () => window.clearTimeout(timeoutId);
  }, [step]);

function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const isSaveAction = submitter?.name === "saveProduct";

    if (step < 3 || !isSaveAction) {
      event.preventDefault();
      if (step < 3) {
        goToNextStep();
      }
    }
  }

  return (
    <form className="mt-2 grid gap-2.5" encType="multipart/form-data" onSubmit={handleSubmit} ref={formRef}>
      {product ? <input name="id" type="hidden" value={product.id} /> : null}

      <div className="grid gap-2 sm:grid-cols-3">
        <StepTab active={step === 1} label="1. Thông tin" />
        <StepTab active={step === 2} label="2. Gia va anh" />
        <StepTab active={step === 3} label="3. Chi tiet" />
      </div>

      <div className="grid gap-3">
        <div className={step === 1 ? "block" : "hidden"}>
        <FormGroup columns="grid-cols-2 xl:grid-cols-4" title="1. Thông tin cơ bản">
          <Field label="Ten san pham" name="name" required={step === 1} value={product?.name} />
          <Field label="SKU" name="sku" required={step === 1} value={product?.sku} />
          <Field label="Slug" name="slug" value={product?.slug} />
          <label className="block">
            <span className="text-xs font-semibold text-gray-500">Danh mục</span>
            <select
              className="mt-1 h-8 w-full rounded-lg border bg-white border border-gray-200 px-3 text-sm outline-none"
              defaultValue={product?.categoryId ?? ""}
              name="categoryId"
              style={{ borderColor: BORDER }}
            >
              <option value="">Không danh mục</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <TextArea className="col-span-2" label="Mo ta ngan" name="shortDescription" value={product?.shortDescription ?? ""} />
        </FormGroup>
        </div>

        <div className={step === 2 ? "block" : "hidden"}>
        <FormGroup title="2. Gia, trang thai va anh">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field
                hint={product ? `Đang hiển thị: ${formatAdminMoney(product.price)}` : "Nhập 25900000 sẽ lưu thành 259000.00"}
                label="Gia so nguyen (luu /100)"
                name="priceInt"
                required={step === 2}
                type="number"
                value={priceInt}
              />
              <Field label="Ton kho" name="stockQuantity" type="number" value={product?.stockQuantity} />
              <Field label="Xuat xu" name="origin" value={product?.origin ?? ""} />
              <label className="block">
                <span className="text-xs font-semibold text-gray-500">Trạng thái</span>
                <select
                  className="mt-1 h-8 w-full rounded-lg border bg-white border border-gray-200 px-3 text-sm outline-none"
                  defaultValue={product?.status ?? "active"}
                  name="status"
                  style={{ borderColor: BORDER }}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <Field label="Badge" name="badge" value={badge} />
              <FileField
                hint="Co the chon nhieu file anh."
                label="Upload file anh"
                name="imageFiles"
              />
            </div>
            <div className="grid gap-2.5">
              {product?.images?.length ? <CurrentImages product={product} /> : null}
              <TextArea
                hint="Moi dong mot URL. Anh dau tien la anh chinh."
                label="Nhieu Image URL"
                name="imageUrls"
                value={imageUrls}
              />
            </div>
          </div>
        </FormGroup>
        </div>

        <div className={step === 3 ? "block" : "hidden"}>
        <FormGroup columns="grid-cols-2 xl:grid-cols-4" title="3. Chi tiet san pham">
          <TextArea className="col-span-2" label="Mo ta san pham" name="description" value={product?.detail?.description ?? ""} />
          <TextArea label="Mo ta bo sung 1" name="descriptionBlockOne" value={extraDescriptions[0] ?? ""} />
          <TextArea label="Mo ta bo sung 2" name="descriptionBlockTwo" value={extraDescriptions[1] ?? ""} />
          <TextArea label="Cong dung" name="benefits" value={getSpecText(product, "benefits")} />
          <TextArea label="Thanh phan" name="ingredients" value={getSpecText(product, "ingredients")} />
          <TextArea label="Huong dan" name="usageGuide" value={product?.detail?.usageGuide ?? ""} />
          <TextArea label="Đổi trả" name="warrantyPolicy" value={product?.detail?.warrantyPolicy ?? ""} />
          <TextArea label="Lưu ý" name="caution" value={getSpecText(product, "caution")} />
          <Field label="Loai da" name="skinType" value={String(product?.detail?.specification.skinType ?? "")} />
          <Field label="Dung tich" name="volume" value={String(product?.detail?.specification.volume ?? "")} />
          <Field label="Ket cau" name="texture" value={getSpecText(product, "texture")} />
        </FormGroup>
        </div>
      </div>

      <div className="sticky bottom-0 flex justify-between gap-3 border-t bg-white border border-gray-200 pt-2" style={{ borderColor: BORDER }}>
        <button
          className="inline-flex h-10 min-w-28 items-center justify-center rounded-lg border px-5 text-sm font-semibold text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={step === 1}
          onClick={goToPreviousStep}
          style={{ borderColor: BORDER }}
          type="button"
        >
          Quay lại
        </button>
        {step < 3 ? (
          <button
            className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white"
            onClick={goToNextStep}
            style={{ backgroundColor: BTN_BG }}
            type="button"
          >
            Tiếp tục
          </button>
        ) : (
          <button
            className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!canSave}
            formAction={action}
            name="saveProduct"
            style={{ backgroundColor: BTN_BG }}
            type="submit"
          >
            {canSave ? submitLabel : "Kiem tra lai"}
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
        backgroundColor: active ? CARD_BG : "#ffffff",
        borderColor: active ? ACCENT : BORDER,
        color: active ? ACCENT : TEXT_MUTED,
      }}
    >
      {label}
    </div>
  );
}

function CurrentImages({ product }: Readonly<{ product: Product }>) {
  return (
    <div>
      <p className="text-sm font-semibold" style={{ color: TEXT_MUTED }}>Ảnh hiện có</p>
      <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
        {product.images?.map((image) => (
          <figure
            className="overflow-hidden rounded-lg border"
            key={image.id}
            style={{ backgroundColor: CARD_BG, borderColor: BORDER }}
          >
            <div
              aria-label={image.altText ?? product.name}
              className="h-16 bg-cover bg-center"
              role="img"
              style={{ backgroundColor: INPUT_BG, backgroundImage: `url(${getAssetUrl(image.imageUrl)})` }}
            />
            <figcaption className="flex items-center justify-between gap-2 p-1.5">
              <span className="truncate text-xs" style={{ color: TEXT_MUTED }}>
                {image.isPrimary ? "Ảnh chính" : `Ảnh ${image.sortOrder + 1}`}
              </span>
              <DeleteImageButton imageId={image.id} productId={product.id} />
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function DeleteImageButton({
  imageId,
  productId,
}: Readonly<{
  imageId: string;
  productId: string;
}>) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      className="inline-flex h-8 min-w-16 items-center justify-center rounded-md px-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
      style={{ backgroundColor: "rgba(220,38,38,0.15)", color: "#fca5a5" }}
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          const formData = new FormData();
          formData.set("productId", productId);
          formData.set("imageId", imageId);
          await deleteProductImageAction(formData);
        });
      }}
      type="button"
    >
      {isPending ? "Đang xóa" : "Xóa"}
    </button>
  );
}

function getSpecText(product: Product | undefined, key: string): string {
  const value = product?.detail?.specification[key];

  return typeof value === "string" ? value : "";
}

function getDescriptionBlocks(product: Product | undefined): string[] {
  const value = product?.detail?.specification.descriptionBlocks;

  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}
