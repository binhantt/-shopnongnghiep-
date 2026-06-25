"use client";

import { create } from "zustand";
import { profileApi } from "./api";
import type { ChangePasswordInput, Profile, UpdateProfileInput } from "./types";

interface ProfileState {
  profile: Profile | null;
  isLoading: boolean;
  message: string;
  loadProfile(): Promise<void>;
  updateProfile(input: UpdateProfileInput): Promise<void>;
  changePassword(input: ChangePasswordInput): Promise<void>;
}

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  isLoading: false,
  message: "",

  async loadProfile() {
    set({ isLoading: true, message: "" });
    try {
      const profile = await profileApi.getMe();
      set({ profile, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không tải được tài khoản",
      });
    }
  },

  async updateProfile(input) {
    set({ isLoading: true, message: "Đang lưu thông tin..." });
    try {
      const profile = await profileApi.updateMe(input);
      set({ profile, isLoading: false, message: "Đã lưu thông tin" });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không lưu được thông tin",
      });
    }
  },

  async changePassword(input) {
    set({ isLoading: true, message: "Đang đổi mật khẩu..." });
    try {
      await profileApi.changePassword(input);
      set({ isLoading: false, message: "Đã cập nhật mật khẩu" });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không đổi được mật khẩu",
      });
    }
  },
}));
