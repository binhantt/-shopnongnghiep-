import { AdminFlash } from "@/features/admin/components/AdminFlash";
import { AdminSearchBox } from "@/features/admin/components/AdminSearchBox";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { AdminTableShell } from "@/features/admin/components/AdminTableShell";
import type { AdminRole, AdminUser } from "@/features/admin/types";
import { serverApiRequest } from "@/shared/api/server-api";
import { createRoleAction } from "./actions";
import { RoleCreateForm } from "./components/RoleCreateForm";
import {
  deleteUserAction,
  updateUserAction,
  updateUserRolesAction,
  updateUserStatusAction,
} from "./actions";

const CARD_BG = "#ffffff";
const BORDER = "#e5e7eb";
const TEXT_MUTED = "#9ca3af";
const ACCENT = "#16a34a";
const ROW_BORDER = "#e5e7eb";

import { UserForm } from "./components/UserForm";
import { UserModal } from "./components/UserModal";

interface AbacPolicy {
  id: string;
  code: string;
  effect: "allow" | "deny";
  action: string;
  resource: string;
  condition: Record<string, unknown>;
}

type AdminUsersPageProps = {
  searchParams?: Promise<{
    q?: string;
    status?: string;
  }>;
};

export default async function AdminUsersPage({ searchParams }: Readonly<AdminUsersPageProps>) {
  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams?.q?.trim() ?? "";
  const usersPath = searchQuery ? `/users?limit=100&q=${encodeURIComponent(searchQuery)}` : "/users?limit=100";
  const [users, roles, policies] = await Promise.all([
    serverApiRequest<AdminUser[]>(usersPath),
    serverApiRequest<AdminRole[]>("/users/roles"),
    serverApiRequest<AbacPolicy[]>("/users/policies"),
  ]);
  const activeUsers = users.filter((user) => user.isActive).length;

  return (
    <AdminTableShell subtitle="Tài khoản" title="Người dùng">
      <div className="grid min-w-0 gap-5">
        <AdminFlash status={resolvedSearchParams?.status} />

        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto]" style={{ backgroundColor: CARD_BG }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Quản lý người dùng
              </p>
              <h2 className="mt-1 text-2xl font-semibold">Tài khoản người dùng</h2>
              <p className="mt-2 text-sm text-gray-500">
                Tìm kiếm, cập nhật thông tin, tạo chức vụ và phân quyền người dùng.
              </p>
            </div>
          </div>
          <div className="grid border-t sm:grid-cols-4" style={{ borderColor: BORDER }}>
            <UserStat label="Tổng tài khoản" value={users.length} />
            <UserStat label="Đang hoạt động" value={activeUsers} />
            <UserStat label="Đã khóa" value={users.length - activeUsers} />
            <UserStat label="Chức vụ" value={roles.length} />
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="flex items-center justify-between gap-4 border-b p-5" style={{ borderColor: BORDER }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Chức vụ
              </p>
              <h2 className="text-xl font-semibold">Quản lý chức vụ</h2>
              <p className="mt-1 text-sm text-gray-500">
                Tạo chức vụ mới và phân quyền chi tiết.
              </p>
            </div>
            <UserModal
              subtitle="Tạo chức vụ"
              title="Tạo chức vụ mới"
              triggerClassName="inline-flex h-10 min-w-32 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white shadow-sm"
              triggerLabel="Tạo chức vụ"
              triggerStyle={{ backgroundColor: "#16a34a" }}
            >
              <RoleCreateForm policies={policies} roles={roles} />
            </UserModal>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-lg border bg-white border border-gray-200 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="flex items-center justify-between gap-4 border-b p-5" style={{ borderColor: BORDER }}>
            <div>
              <p className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
                Danh sách
              </p>
              <h2 className="text-xl font-semibold">Danh sách người dùng</h2>
            </div>
            <AdminStatusBadge tone="accent">{users.length} tài khoản</AdminStatusBadge>
          </div>
          <div className="border-b p-5" style={{ borderColor: BORDER }}>
            <AdminSearchBox embedded initialQuery={searchQuery} key={searchQuery} placeholder="Tìm theo tên hoặc email..." />
          </div>
          <div className="min-w-0 overflow-x-auto px-4 pb-2">
            <table className="w-full min-w-[980px] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: BORDER, color: TEXT_MUTED }}>
                  <th className="w-[17%] py-3 pr-3 font-semibold">Người dùng</th>
                  <th className="w-[18%] py-3 pr-3 font-semibold">Email</th>
                  <th className="w-[8%] py-3 pr-3 font-semibold">Đăng nhập</th>
                  <th className="w-[11%] py-3 pr-3 font-semibold">Chức vụ</th>
                  <th className="w-[18%] py-3 pr-3 font-semibold">Liên hệ</th>
                  <th className="w-[10%] py-3 pr-3 font-semibold">Trạng thái</th>
                  <th className="w-[18%] py-3 font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((user) => <UserRow key={user.id} roles={roles} user={user} />)
                ) : (
                  <tr>
                    <td className="py-10 text-center text-sm font-medium text-zinc-500" colSpan={7}>
                      {searchQuery ? "Không tìm thấy người dùng" : "Chưa có người dùng"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminTableShell>
  );
}

function UserStat({ label, value }: Readonly<{ label: string; value: number }>) {
  return (
    <div className="border-b px-5 py-4 sm:border-r sm:last:border-r-0" style={{ borderColor: BORDER }}>
      <p className="text-xs font-semibold uppercase text-zinc-500">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}


function UserRow({ roles, user }: Readonly<{ roles: AdminRole[]; user: AdminUser }>) {
  const contactLine = getContactLine(user);

  return (
    <tr className="border-b last:border-0 hover:bg-gray-100" style={{ borderColor: ROW_BORDER }}>
      <td className="h-14 overflow-hidden py-2 pr-3 align-middle">
        <div className="flex min-w-0 items-center gap-2">
          <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-green-50 text-xs font-bold text-green-600">
            {getInitials(user.fullName)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold" title={user.fullName}>
              {user.fullName}
            </p>
            <p className="truncate text-[11px] text-zinc-400" title={user.id}>
              {getShortId(user.id)}
            </p>
          </div>
        </div>
      </td>
      <td className="h-14 overflow-hidden py-2 pr-3 align-middle text-gray-500">
        <p className="truncate" title={user.email}>
          {user.email}
        </p>
      </td>
      <td className="h-14 overflow-hidden whitespace-nowrap py-2 pr-3 align-middle text-zinc-500">{getProviderLabel(user.provider)}</td>
      <td className="h-14 overflow-hidden py-2 pr-3 align-middle">
        <RoleBadges roles={user.roles} />
      </td>
      <td className="h-14 overflow-hidden py-2 pr-3 align-middle text-zinc-500">
        <p className="truncate" title={contactLine}>
          {contactLine}
        </p>
      </td>
      <td className="h-14 overflow-hidden whitespace-nowrap py-2 pr-3 align-middle">
        <AdminStatusBadge tone={user.isActive ? "success" : "neutral"}>{user.isActive ? "Đang hoạt động" : "Đã khóa"}</AdminStatusBadge>
      </td>
      <td className="h-14 overflow-hidden py-2 align-middle">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <UserModal
            subtitle="Sửa người dùng"
            title={user.fullName}
            triggerClassName="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border px-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
            triggerLabel="Sửa"
            triggerStyle={{ borderColor: "#e5e7eb" }}
          >
            <UserForm action={updateUserAction} submitLabel="Lưu thay đổi" user={user} />
          </UserModal>
          <UserModal
            subtitle="Phân quyền"
            title={`Chức vụ của ${user.fullName}`}
            triggerClassName="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border px-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
            triggerLabel="Chức vụ"
            triggerStyle={{ borderColor: "#e5e7eb" }}
          >
            <UserRolesForm roles={roles} user={user} />
          </UserModal>
          <form action={updateUserStatusAction} className="shrink-0">
            <input name="id" type="hidden" value={user.id} />
            <input name="isActive" type="hidden" value={user.isActive ? "false" : "true"} />
            <button
              className={`inline-flex h-8 min-w-14 items-center justify-center rounded-lg border px-2 text-xs font-semibold ${
                user.isActive ? "text-amber-300 hover:bg-gray-100" : "text-[#4ade80] hover:bg-gray-100"
              }`}
              style={{ borderColor: "#e5e7eb" }}
            >
              {user.isActive ? "Khóa" : "Mở khóa"}
            </button>
          </form>
          <UserModal
            size="compact"
            subtitle="Xóa người dùng"
            title="Xóa người dùng"
            triggerClassName="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border px-2 text-xs font-semibold text-red-300 hover:bg-gray-100"
            triggerLabel="Xóa"
            triggerStyle={{ borderColor: "#e5e7eb" }}
          >
            <p className="mt-4 text-sm text-gray-500">
              Bạn chắc chắn muốn xóa người dùng <span className="font-semibold text-gray-900">{user.fullName}</span>?
            </p>
            <form action={deleteUserAction} className="mt-5 flex justify-end">
              <input name="id" type="hidden" value={user.id} />
              <button className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg bg-red-600 px-5 text-sm font-semibold text-white">
                Xóa người dùng
              </button>
            </form>
          </UserModal>
        </div>
      </td>
    </tr>
  );
}

function UserRolesForm({ roles, user }: Readonly<{ roles: AdminRole[]; user: AdminUser }>) {
  const userRoleIds = new Set(user.roles.map((role) => role.id));

  return (
    <form action={updateUserRolesAction} className="mt-4 grid gap-3">
      <input name="id" type="hidden" value={user.id} />
      <div className="grid gap-2 rounded-lg border bg-white p-3" style={{ borderColor: BORDER }}>
        {roles.map((role) => (
          <label key={role.id} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm" style={{ backgroundColor: "#f9fafb" }}>
            <input defaultChecked={userRoleIds.has(role.id)} name="roleIds" type="checkbox" value={role.id} />
            <span>
              <span className="font-semibold text-gray-700">{getRoleLabel(role)}</span>
              <span className="ml-2 text-xs" style={{ color: TEXT_MUTED }}>{role.code}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="flex justify-end">
        <button className="inline-flex h-10 min-w-32 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white">
          Lưu chức vụ
        </button>
      </div>
    </form>
  );
}

function RoleBadges({ roles }: Readonly<{ roles: AdminRole[] }>) {
  if (!roles.length) {
    return <span className="text-xs" style={{ color: TEXT_MUTED }}>Chưa có</span>;
  }

  return (
    <div className="flex max-w-full min-w-0 items-center gap-1 overflow-hidden">
      {roles.slice(0, 1).map((role) => (
        <span key={role.id} className="min-w-0 truncate rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-600">
          {getRoleLabel(role)}
        </span>
      ))}
      {roles.length > 1 ? <span className="shrink-0 text-xs font-semibold" style={{ color: TEXT_MUTED }}>+{roles.length - 1}</span> : null}
    </div>
  );
}

function getPhone(user: AdminUser): string {
  const phone = user.attributes.phone;
  return typeof phone === "string" && phone ? phone : "-";
}

function getProviderLabel(provider: string): string {
  return provider === "google" ? "Google" : "Email";
}

function getAddress(user: AdminUser): string {
  const parts = [
    user.attributes.shippingAddress,
    user.attributes.ward,
    user.attributes.district,
    user.attributes.province,
  ].filter((value): value is string => typeof value === "string" && Boolean(value.trim()));

  return parts.length ? parts.join(", ") : "Chưa có địa chỉ";
}

function getContactLine(user: AdminUser): string {
  const phone = getPhone(user);
  const address = getAddress(user);
  return address === "Chưa có địa chỉ" ? phone : `${phone} - ${address}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : parts[0]?.slice(0, 2);
  return (initials || "ND").toUpperCase();
}

function getRoleLabel(role: AdminRole): string {
  if (role.code === "admin") {
    return "Quản trị viên";
  }

  if (role.code === "customer") {
    return "Khách hàng";
  }

  return role.name;
}

function getShortId(id: string): string {
  return id.slice(0, 8);
}
