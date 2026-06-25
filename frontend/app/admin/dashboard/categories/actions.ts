"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Category } from "@/features/categories/types";
import { serverApiFormMutation, serverApiMutation } from "@/shared/api/server-api";

type CategoryPayload = {
  attributes?: Record<string, unknown>;
  description?: string | null;
  imageUrl?: string | null;
  isActive?: boolean;
  name?: string;
  parentId?: string | null;
  slug?: string;
  sortOrder?: number;
};

export async function createCategoryAction(formData: FormData): Promise<void> {
  const category = await serverApiMutation<Category>("/categories", {
    method: "POST",
    body: getCategoryPayload(formData, true),
  });
  await uploadCategoryImage(category.id, formData);
  revalidateCategories();
  redirect("/admin/dashboard/categories?status=category-created");
}

export async function updateCategoryAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");

  if (!id) {
    throw new Error("Missing category id");
  }

  await serverApiMutation(`/categories/${id}`, {
    method: "PATCH",
    body: getCategoryPayload(formData, false),
  });
  await uploadCategoryImage(id, formData);
  revalidateCategories();
  redirect("/admin/dashboard/categories?status=category-updated");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");

  if (!id) {
    throw new Error("Missing category id");
  }

  await serverApiMutation(`/categories/${id}`, { method: "DELETE" });
  revalidateCategories();
  redirect("/admin/dashboard/categories?status=category-deleted");
}

function getCategoryPayload(formData: FormData, requireCoreFields: boolean): CategoryPayload {
  const name = getText(formData, "name");
  const payload: CategoryPayload = {
    attributes: {
      tone: getText(formData, "tone") || undefined,
    },
    description: getText(formData, "description") || null,
    imageUrl: getText(formData, "imageUrl") || null,
    isActive: getText(formData, "isActive") !== "false",
    name,
    parentId: getText(formData, "parentId") || null,
    slug: getText(formData, "slug") || toSlug(name),
    sortOrder: getInteger(formData, "sortOrder"),
  };

  if (!requireCoreFields) {
    return Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== "" && value !== undefined),
    ) as CategoryPayload;
  }

  return payload;
}

function revalidateCategories(): void {
  revalidatePath("/admin/dashboard/categories");
  revalidatePath("/admin/dashboard/products");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
}

function getText(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function getInteger(formData: FormData, key: string): number {
  const value = Number(formData.get(key) ?? 0);

  return Number.isFinite(value) ? Math.trunc(value) : 0;
}

async function uploadCategoryImage(categoryId: string, formData: FormData): Promise<void> {
  const file = formData.get("imageFile");

  if (!(file instanceof File) || file.size === 0) {
    return;
  }

  const imageForm = new FormData();
  imageForm.set("image", file);

  await serverApiFormMutation(`/categories/${categoryId}/image`, {
    method: "POST",
    body: imageForm,
  });
}

function toSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
