"use client";

import { create } from "zustand";
import { adminApi } from "./api";
import type { AdminDashboardData } from "./types";

interface AdminState extends AdminDashboardData {
  isLoading: boolean;
  message: string;
  loadDashboard(): Promise<void>;
}

export const useAdminStore = create<AdminState>((set) => ({
  categories: [],
  orders: [],
  products: [],
  users: [],
  isLoading: false,
  message: "",

  async loadDashboard() {
    set({ isLoading: true, message: "" });
    try {
      const data = await adminApi.getDashboard();
      set({ ...data, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không tải được dashboard",
      });
    }
  },
}));
