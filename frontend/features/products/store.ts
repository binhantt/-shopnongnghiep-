"use client";

import { create } from "zustand";
import { productsApi } from "./api";
import type { Product } from "./types";

interface ProductsState {
  activeCategoryId: string;
  searchQuery: string;
  isLoading: boolean;
  message: string;
  products: Product[];
  loadProducts(categoryId?: string, searchQuery?: string): Promise<void>;
  searchProducts(searchQuery: string): Promise<void>;
  setActiveCategory(categoryId: string): Promise<void>;
}

export const useProductsStore = create<ProductsState>((set) => ({
  activeCategoryId: "",
  searchQuery: "",
  isLoading: false,
  message: "",
  products: [],

  async loadProducts(categoryId = "", searchQuery = "") {
    set({ isLoading: true, message: "", activeCategoryId: categoryId, searchQuery });
    try {
      const products = await productsApi.getFeatured(categoryId || undefined, searchQuery || undefined);
      set({ products, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không tải được sản phẩm",
      });
    }
  },

  async setActiveCategory(categoryId) {
    await useProductsStore.getState().loadProducts(categoryId, "");
  },

  async searchProducts(searchQuery) {
    await useProductsStore.getState().loadProducts("", searchQuery);
  },
}));
