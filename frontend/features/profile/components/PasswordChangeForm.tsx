"use client";

import { useProfileStore } from "../store";

export function PasswordChangeForm() {
  const { changePassword, isLoading, message } = useProfileStore();

  async function submit(formData: FormData) {
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      useProfileStore.setState({ message: "Mật khẩu mới không khớp" });
      return;
    }

    await changePassword({
      currentPassword: String(formData.get("currentPassword") ?? ""),
      newPassword,
    });
  }

  return (
    <form action={submit} className="grid gap-4 lg:grid-cols-3">
      <label className="block">
        <span className="text-sm font-medium text-gray-600">Mật khẩu hiện tại</span>
        <input
          className="mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition-all focus:bg-white focus:ring-2 focus:ring-green-600/30 placeholder:text-gray-400"
          minLength={8}
          name="currentPassword"
          required
          type="password"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-gray-600">Mật khẩu mới</span>
        <input
          className="mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition-all focus:bg-white focus:ring-2 focus:ring-green-600/30 placeholder:text-gray-400"
          minLength={8}
          name="newPassword"
          required
          type="password"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-gray-600">Nhập lại mật khẩu</span>
        <input
          className="mt-2 h-11 w-full rounded-lg bg-white px-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition-all focus:bg-white focus:ring-2 focus:ring-green-600/30 placeholder:text-gray-400"
          minLength={8}
          name="confirmPassword"
          required
          type="password"
        />
      </label>
      <div className="flex flex-col gap-3 lg:col-span-3 sm:flex-row sm:items-center">
        <button
          className="inline-flex h-11 min-w-32 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
          disabled={isLoading}
        >
          {isLoading ? "Đang đổi" : "Đổi mật khẩu"}
        </button>
        {message ? <span className="text-sm font-medium text-green-600">{message}</span> : null}
      </div>
    </form>
  );
}
