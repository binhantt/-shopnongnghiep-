"use client";

import { create } from "zustand";
import { cartApi } from "./api";
import type { Order } from "@/features/orders/types";
import type { Cart, CheckoutInput } from "./types";

interface CartState {
  cart: Cart;
  isLoading: boolean;
  message: string;
  status: "idle" | "forbidden" | "unauthorized";
  addItem(productId: string, quantity?: number): Promise<void>;
  checkout(input: CheckoutInput): Promise<Order | null>;
  deleteItem(itemId: string): Promise<void>;
  loadCart(): Promise<void>;
  updateItem(itemId: string, quantity: number): Promise<void>;
}

const emptyCart: Cart = { items: [], totalAmount: "0.00" };

export const useCartStore = create<CartState>((set) => ({
  cart: emptyCart,
  isLoading: false,
  message: "",
  status: "idle",

  async loadCart() {
    set({ isLoading: true, message: "", status: "idle" });
    try {
      const cart = await cartApi.getMine();
      set({ cart, isLoading: false, status: "idle" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không tải được giỏ hàng";
      set({
        isLoading: false,
        message,
        status: getCartErrorStatus(message),
      });
    }
  },

  async addItem(productId, quantity = 1) {
    set({ isLoading: true, message: "Đang thêm vào giỏ..." });
    try {
      const cart = await cartApi.addItem(productId, quantity);
      set({ cart, isLoading: false, message: "Đã thêm vào giỏ" });
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Không thêm được giỏ hàng",
      });
    }
  },

  async updateItem(itemId, quantity) {
    set({ isLoading: true, message: "" });
    try {
      const cart = await cartApi.updateItem(itemId, quantity);
      set({ cart, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Không cập nhật được giỏ hàng",
      });
    }
  },

  async deleteItem(itemId) {
    set({ isLoading: true, message: "" });
    try {
      await cartApi.deleteItem(itemId);
      const cart = await cartApi.getMine();
      set({ cart, isLoading: false, message: "Đã xóa sản phẩm" });
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Không xóa được sản phẩm",
      });
    }
  },

  async checkout(input) {
    set({ isLoading: true, message: "Đang đặt hàng..." });
    try {
      const order = await cartApi.checkout(input);
      set({ cart: emptyCart, isLoading: false, message: "Đặt hàng thành công" });
      return order;
    } catch (error) {
      set({
        isLoading: false,
        message: error instanceof Error ? error.message : "Không đặt được hàng",
      });
      return null;
    }
  },
}));

function getCartErrorStatus(message: string): CartState["status"] {
  const normalized = message.toLowerCase();

  if (normalized.includes("unauthorized") || normalized.includes("dang nhap") || normalized.includes("đăng nhập")) {
    return "unauthorized";
  }

  if (normalized.includes("forbidden")) {
    return "forbidden";
  }

  return "idle";
}
