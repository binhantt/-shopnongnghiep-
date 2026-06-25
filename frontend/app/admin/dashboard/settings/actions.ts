"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverApiMutation, serverApiRequest } from "@/shared/api/server-api";

export interface Setting {
  key: string;
  value: unknown;
  updatedAt: string;
}

export async function getSettings(): Promise<Setting[]> {
  return serverApiRequest<Setting[]>("/settings");
}

export async function updateSettingAction(formData: FormData): Promise<void> {
  const key = String(formData.get("key") ?? "").trim();
  const rawValue = formData.get("value");
  let value: unknown = rawValue;

  // Convert known boolean settings
  if (["maintenance_mode", "api_key_enabled", "bp_sap_enabled", "support_bot_enabled"].includes(key)) {
    value = rawValue === "true";
  }

  if (!key) {
    throw new Error("Missing setting key");
  }

  await serverApiMutation(`/settings/${encodeURIComponent(key)}`, {
    method: "PATCH",
    body: { value },
  });

  revalidatePath("/admin/dashboard/settings");
  redirect("/admin/dashboard/settings?status=setting-updated");
}

export async function saveBotApiKeyAction(formData: FormData): Promise<void> {
  const key = String(formData.get("key") ?? "").trim();
  const value = String(formData.get("value") ?? "").trim();

  if (!key) {
    throw new Error("Missing setting key");
  }

  await serverApiMutation(`/settings/${encodeURIComponent(key)}`, {
    method: "PATCH",
    body: { value },
  });

  revalidatePath("/admin/dashboard/settings");
  redirect("/admin/dashboard/settings?status=api-key-saved");
}
