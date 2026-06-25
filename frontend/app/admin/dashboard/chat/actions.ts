"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverApiMutation } from "@/shared/api/server-api";

export async function updateSettingAction(formData: FormData): Promise<void> {
  const key = String(formData.get("key") ?? "").trim();
  const rawValue = formData.get("value");
  let value: unknown = rawValue;

  if (["support_bot_enabled"].includes(key)) {
    value = rawValue === "true";
  }

  if (!key) {
    throw new Error("Missing setting key");
  }

  await serverApiMutation(`/settings/${encodeURIComponent(key)}`, {
    method: "PATCH",
    body: { value },
  });

  revalidatePath("/admin/dashboard/chat");
  redirect("/admin/dashboard/chat?status=setting-updated");
}

export async function saveBotApiKeyAction(formData: FormData): Promise<void> {
  const value = String(formData.get("value") ?? "").trim();

  await serverApiMutation("/settings/support_bot_api_key", {
    method: "PATCH",
    body: { value },
  });

  revalidatePath("/admin/dashboard/chat");
  redirect("/admin/dashboard/chat?status=api-key-saved");
}

export async function saveSystemPromptAction(formData: FormData): Promise<void> {
  const value = String(formData.get("value") ?? "").trim();

  await serverApiMutation("/settings/support_bot_system_prompt", {
    method: "PATCH",
    body: { value },
  });

  revalidatePath("/admin/dashboard/chat");
  redirect("/admin/dashboard/chat?status=system-prompt-saved");
}

export async function saveBotModelAction(formData: FormData): Promise<void> {
  const value = String(formData.get("value") ?? "").trim();

  await serverApiMutation("/settings/support_bot_model", {
    method: "PATCH",
    body: { value },
  });

  revalidatePath("/admin/dashboard/chat");
  redirect("/admin/dashboard/chat?status=model-saved");
}
