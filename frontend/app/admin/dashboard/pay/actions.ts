"use server";

import { redirect } from "next/navigation";
import { serverApiMutation } from "@/shared/api/server-api";

function getRequiredText(formData: FormData, name: string): string {
  const value = String(formData.get(name) ?? "").trim();

  if (!value) {
    throw new Error(`Thiếu ${name}`);
  }

  return value;
}

export async function manualTopupAction(formData: FormData): Promise<void> {
  await serverApiMutation("/pay/admin/manual-topups", {
    method: "POST",
    body: {
      amount: Number(getRequiredText(formData, "amount")),
      description: getRequiredText(formData, "description"),
      userId: getRequiredText(formData, "userId"),
    },
  });

  redirect("/admin/dashboard/pay?status=pay-manual-topup");
}
