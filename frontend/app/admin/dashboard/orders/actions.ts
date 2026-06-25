"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverApiMutation } from "@/shared/api/server-api";

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  const id = getRequiredText(formData, "id");

  await serverApiMutation(`/orders/${id}/status`, {
    method: "PATCH",
    body: {
      reason: getText(formData, "reason") || undefined,
      status: getRequiredText(formData, "status"),
    },
  });

  revalidateOrders();
  redirect("/admin/dashboard/orders?status=order-updated");
}

export async function createDeliveryTrackingAction(formData: FormData): Promise<void> {
  const id = getRequiredText(formData, "id");

  await serverApiMutation(`/orders/${id}/delivery-trackings`, {
    method: "POST",
    body: {
      carrierName: getText(formData, "carrierName") || undefined,
      deliveryStatus: getRequiredText(formData, "deliveryStatus"),
      note: getText(formData, "note") || undefined,
      trackingCode: getText(formData, "trackingCode") || undefined,
    },
  });

  revalidateOrders();
  redirect("/admin/dashboard/orders?status=order-tracking-created");
}

export async function createReturnReasonAction(formData: FormData): Promise<void> {
  const id = getRequiredText(formData, "id");

  await serverApiMutation(`/orders/${id}/return-reasons`, {
    method: "POST",
    body: {
      orderItemId: getText(formData, "orderItemId") || undefined,
      reason: getRequiredText(formData, "reason"),
    },
  });

  revalidateOrders();
  redirect("/admin/dashboard/orders?status=order-return-created");
}

export async function createCancelReasonAction(formData: FormData): Promise<void> {
  const id = getRequiredText(formData, "id");

  await serverApiMutation(`/orders/${id}/cancel-reasons`, {
    method: "POST",
    body: {
      reason: getRequiredText(formData, "reason"),
      source: getText(formData, "source") || "admin",
    },
  });

  revalidateOrders();
  redirect("/admin/dashboard/orders?status=order-cancel-created");
}

export async function createWarehouseExportAction(formData: FormData): Promise<void> {
  const id = getRequiredText(formData, "id");

  await serverApiMutation(`/orders/${id}/warehouse-exports`, {
    method: "POST",
    body: {
      exportReason: getRequiredText(formData, "exportReason"),
      note: getText(formData, "note") || undefined,
      productId: getRequiredText(formData, "productId"),
      quantity: getInteger(formData, "quantity"),
    },
  });

  revalidateOrders();
  redirect("/admin/dashboard/orders?status=order-export-created");
}

function revalidateOrders(): void {
  revalidatePath("/admin/dashboard/orders");
  revalidatePath("/admin/dashboard");
}

function getRequiredText(formData: FormData, key: string): string {
  const value = getText(formData, key);

  if (!value) {
    throw new Error(`Missing ${key}`);
  }

  return value;
}

function getText(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function getInteger(formData: FormData, key: string): number {
  const value = Number(formData.get(key) ?? 0);

  return Number.isFinite(value) ? Math.trunc(value) : 0;
}
