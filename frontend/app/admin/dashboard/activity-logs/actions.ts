"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverApiMutation } from "@/shared/api/server-api";

export async function hideActivityLogAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    throw new Error("Missing activity log id");
  }

  await serverApiMutation(`/activity-logs/${id}`, {
    method: "DELETE",
  });

  revalidatePath("/admin/dashboard/activity-logs");
  redirect("/admin/dashboard/activity-logs?status=log-hidden");
}
