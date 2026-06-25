"use client";

import { create } from "zustand";
import { categoriesApi } from "./api";
import type { Category } from "./types";

interface CategoriesState {
  categories: Category[];
  isLoading: boolean;
  message: string;
  loadCategories(): Promise<void>;
}

export const useCategoriesStore = create<CategoriesState>((set) => ({
  categories: [],
  isLoading: false,
  message: "",

  async loadCategories() {
    set({ isLoading: true, message: "" });
    try {
      const categories = await categoriesApi.getAll();
      set({ categories, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không tải được danh mục",
      });
    }
  },
}));
