"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverApiMutation } from "@/shared/api/server-api";

type HeroPayload = {
  actions: {
    href: string;
    label: string;
    variant: "primary" | "secondary";
  }[];
  description: string;
  eyebrow: string;
  imageUrl: null | string;
  title: string;
};

export async function updateHeroAction(formData: FormData): Promise<void> {
  await serverApiMutation("/storefront/hero", {
    body: getHeroPayload(formData),
    method: "POST",
  });

  revalidatePath("/admin/dashboard/hero");
  revalidatePath("/");

  redirect("/admin/dashboard/hero?status=hero-updated");
}

function getHeroPayload(formData: FormData): HeroPayload {
  const imageUrl = getText(formData, "imageUrl");

  return {
    actions: [
      {
        href: getText(formData, "primaryHref") || "#products",
        label: getText(formData, "primaryLabel") || "Mua ngay",
        variant: "primary",
      },
      {
        href: getText(formData, "secondaryHref") || "#organic",
        label: getText(formData, "secondaryLabel") || "Tìm hiểu thêm",
        variant: "secondary",
      },
    ],
    description: getText(formData, "description"),
    eyebrow: getText(formData, "eyebrow"),
    imageUrl: imageUrl || null,
    title: getText(formData, "title"),
  };
}

function getText(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}
