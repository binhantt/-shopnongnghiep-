"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverApiMutation } from "@/shared/api/server-api";

type UserPayload = {
  district?: string;
  email?: string;
  fullName?: string;
  phone?: string;
  province?: string;
  ward?: string;
};

type RolePayload = {
  code: string;
  inheritsRoleCode?: string;
  name: string;
};

export async function createRoleAction(formData: FormData): Promise<void> {
  const policyIds = formData.getAll("policyIds").map((v) => String(v).trim()).filter(Boolean);

  await serverApiMutation("/users/roles", {
    method: "POST",
    body: {
      ...getRolePayload(formData),
      policyIds: policyIds.length ? policyIds : undefined,
    },
  });

  revalidateUsers();
  redirect("/admin/dashboard/users?status=role-created");
}

export async function updateUserAction(formData: FormData): Promise<void> {
  const id = getText(formData, "id");

  if (!id) {
    throw new Error("Missing user id");
  }

  await serverApiMutation(`/users/${id}/profile`, {
    method: "PATCH",
    body: getUserPayload(formData),
  });

  revalidateUsers();
  redirect("/admin/dashboard/users?status=user-updated");
}

export async function deleteUserAction(formData: FormData): Promise<void> {
  const id = getText(formData, "id");

  if (!id) {
    throw new Error("Missing user id");
  }

  await serverApiMutation(`/users/${id}`, { method: "DELETE" });
  revalidateUsers();
  redirect("/admin/dashboard/users?status=user-deleted");
}

export async function updateUserStatusAction(formData: FormData): Promise<void> {
  const id = getText(formData, "id");
  const isActive = getText(formData, "isActive") === "true";

  if (!id) {
    throw new Error("Missing user id");
  }

  await serverApiMutation(`/users/${id}/status`, {
    method: "PATCH",
    body: { isActive },
  });

  revalidateUsers();
  redirect(`/admin/dashboard/users?status=${isActive ? "user-unlocked" : "user-locked"}`);
}

export async function updateUserRolesAction(formData: FormData): Promise<void> {
  const id = getText(formData, "id");
  const roleIds = formData
    .getAll("roleIds")
    .map((value) => String(value).trim())
    .filter(Boolean);

  if (!id) {
    throw new Error("Missing user id");
  }

  await serverApiMutation(`/users/${id}/roles`, {
    method: "PATCH",
    body: { roleIds },
  });

  revalidateUsers();
  redirect("/admin/dashboard/users?status=user-roles-updated");
}

function getRolePayload(formData: FormData): RolePayload {
  const inheritsRoleCode = getText(formData, "inheritsRoleCode");

  return {
    code: getText(formData, "code"),
    inheritsRoleCode: inheritsRoleCode || undefined,
    name: getText(formData, "name"),
  };
}

function getUserPayload(formData: FormData): UserPayload {
  return {
    district: getText(formData, "district"),
    email: getText(formData, "email"),
    fullName: getText(formData, "fullName"),
    phone: getText(formData, "phone"),
    province: getText(formData, "province"),
    ward: getText(formData, "ward"),
  };
}

function revalidateUsers(): void {
  revalidatePath("/admin/dashboard/users");
  revalidatePath("/admin/dashboard");
}

function getText(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}
