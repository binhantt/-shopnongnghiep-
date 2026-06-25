"use client";

import { create } from "zustand";
import { clearAuthSession, saveAuthSession } from "@/shared/api/auth-session";
import { authApi } from "./api";
import type { AuthUser, GoogleLoginInput, LoginInput, RegisterInput } from "./types";

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  message: string;
  login(input: LoginInput): Promise<void>;
  loginWithGoogle(input: GoogleLoginInput): Promise<void>;
  register(input: RegisterInput): Promise<void>;
  logout(): Promise<void>;
  clearMessage(): void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  message: "",

  async login(input) {
    set({ isLoading: true, message: "Đang đăng nhập..." });
    try {
      const session = await authApi.login(input);
      saveAuthSession(session);
      set({
        user: session.user,
        isLoading: false,
        message: "Đăng nhập thành công",
      });
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Đăng nhập thất bại",
      });
    }
  },

  async loginWithGoogle(input) {
    set({ isLoading: true, message: "Đang đăng nhập bằng Google..." });
    try {
      const session = await authApi.loginWithGoogle(input);
      saveAuthSession(session);
      set({
        user: session.user,
        isLoading: false,
        message: "Đăng nhập Google thành công",
      });
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Đăng nhập Google thất bại",
      });
    }
  },

  async register(input) {
    set({ isLoading: true, message: "Đang tạo tài khoản..." });
    try {
      const session = await authApi.register(input);
      saveAuthSession(session);
      set({
        user: session.user,
        isLoading: false,
        message: "Đăng ký thành công",
      });
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Đăng ký thất bại",
      });
    }
  },

  async logout() {
    set({ isLoading: true, message: "Đang đăng xuất..." });
    try {
      await authApi.logout();
      clearAuthSession();
      set({ user: null, isLoading: false, message: "Đã đăng xuất" });
    } catch (error) {
      clearAuthSession();
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Đăng xuất thất bại",
      });
    }
  },

  clearMessage() {
    set({ message: "" });
  },
}));
