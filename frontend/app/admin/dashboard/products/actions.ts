"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverApiFormMutation, serverApiMutation } from "@/shared/api/server-api";
import type { Product } from "@/features/products/types";

type ProductPayload = {
  attributes?: Record<string, unknown>;
  categoryId?: string | null;
  images?: {
    altText: string | null;
    imageUrl: string;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  detail?: {
    description: string | null;
    specification: Record<string, unknown>;
    usageGuide: string | null;
    warrantyPolicy: string | null;
  };
  name?: string;
  origin?: string | null;
  price?: number;
  shortDescription?: string | null;
  sku?: string;
  slug?: string;
  status?: string;
  stockQuantity?: number;
};

export async function createProductAction(formData: FormData): Promise<void> {
  const payload = getProductPayload(formData, true);

  const product = await serverApiMutation<Product>("/products", {
    method: "POST",
    body: payload,
  });
  await uploadImageFiles(product.id, formData);
  revalidatePath("/admin/dashboard/products");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  redirect("/admin/dashboard/products?status=product-created");
}

export async function updateProductAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const payload = getProductPayload(formData, false);

  if (!id) {
    throw new Error("Missing product id");
  }

  await serverApiMutation(`/products/${id}`, {
    method: "PATCH",
    body: payload,
  });
  await uploadImageFiles(id, formData);
  revalidatePath("/admin/dashboard/products");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  redirect("/admin/dashboard/products?status=product-updated");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");

  if (!id) {
    throw new Error("Missing product id");
  }

  await serverApiMutation(`/products/${id}`, { method: "DELETE" });
  revalidatePath("/admin/dashboard/products");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  redirect("/admin/dashboard/products?status=product-deleted");
}

export async function deleteProductImageAction(formData: FormData): Promise<void> {
  const productId = String(formData.get("productId") ?? "");
  const imageId = String(formData.get("imageId") ?? "");

  if (!productId || !imageId) {
    throw new Error("Missing product image id");
  }

  await serverApiMutation(`/products/${productId}/images/${imageId}`, {
    method: "DELETE",
  });
  revalidatePath("/admin/dashboard/products");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
}

function getProductPayload(formData: FormData, requireCoreFields: boolean): ProductPayload {
  const name = getText(formData, "name");
  const imageUrls = getImageUrls(formData);
  const badge = getText(formData, "badge");
  const payload: ProductPayload = {
    attributes: badge ? { badge } : {},
    categoryId: getText(formData, "categoryId") || null,
    detail: {
      description: getText(formData, "description") || null,
      specification: getSpecification(formData),
      usageGuide: getText(formData, "usageGuide") || null,
      warrantyPolicy: getText(formData, "warrantyPolicy") || null,
    },
    name,
    origin: getText(formData, "origin") || null,
    price: getInteger(formData, "priceInt") / 100,
    shortDescription: getText(formData, "shortDescription") || null,
    sku: getText(formData, "sku"),
    slug: getText(formData, "slug") || toSlug(name),
    status: getText(formData, "status") || "active",
    stockQuantity: getInteger(formData, "stockQuantity"),
  };

  if (imageUrls.length > 0) {
    payload.images = imageUrls.map((imageUrl, index) => ({
      altText: name || null,
      imageUrl,
      isPrimary: index === 0,
      sortOrder: index,
    }));
  }

  if (!requireCoreFields) {
    return Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== "" && value !== undefined),
    ) as ProductPayload;
  }

  return payload;
}

function getText(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function getInteger(formData: FormData, key: string): number {
  const value = Number(formData.get(key) ?? 0);

  return Number.isFinite(value) ? Math.trunc(value) : 0;
}

function getImageUrls(formData: FormData): string[] {
  return getText(formData, "imageUrls")
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

async function uploadImageFiles(productId: string, formData: FormData): Promise<void> {
  const files = formData
    .getAll("imageFiles")
    .filter((value): value is File => value instanceof File && value.size > 0);

  for (const file of files) {
    const imageForm = new FormData();
    imageForm.set("image", file);
    await serverApiFormMutation(`/products/${productId}/images`, {
      method: "POST",
      body: imageForm,
    });
  }
}

function getSpecification(formData: FormData): Record<string, unknown> {
  return {
    benefits: getText(formData, "benefits") || undefined,
    caution: getText(formData, "caution") || undefined,
    descriptionBlocks: [
      getText(formData, "descriptionBlockOne"),
      getText(formData, "descriptionBlockTwo"),
    ].filter(Boolean),
    ingredients: getText(formData, "ingredients") || undefined,
    skinType: getText(formData, "skinType") || undefined,
    texture: getText(formData, "texture") || undefined,
    volume: getText(formData, "volume") || undefined,
  };
}

function toSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
