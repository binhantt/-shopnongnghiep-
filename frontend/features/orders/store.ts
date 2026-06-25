"use client";

import { create } from "zustand";
import { ordersApi } from "./api";
import type { Order, UpdateOrderInput } from "./types";

interface OrdersState {
  orders: Order[];
  isLoading: boolean;
  message: string;
  cancelOrder(orderId: string, reason: string): Promise<void>;
  loadOrders(): Promise<void>;
  returnOrder(orderId: string, reason: string): Promise<void>;
  updateOrder(orderId: string, input: UpdateOrderInput): Promise<void>;
}

export const useOrdersStore = create<OrdersState>((set) => ({
  orders: [],
  isLoading: false,
  message: "",

  async cancelOrder(orderId, reason) {
    set({ isLoading: true, message: "Đang hủy đơn hàng..." });
    try {
      await ordersApi.cancelMine(orderId, reason);
      const orders = await ordersApi.getMine();
      set({ orders, isLoading: false, message: "Đã gửi yêu cầu hủy đơn hàng" });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không hủy được đơn hàng",
      });
    }
  },

  async loadOrders() {
    set({ isLoading: true, message: "" });
    try {
      const orders = await ordersApi.getMine();
      set({ orders, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không tải được đơn hàng",
      });
    }
  },

  async returnOrder(orderId, reason) {
    set({ isLoading: true, message: "Đang gửi yêu cầu trả hàng..." });
    try {
      await ordersApi.returnMine(orderId, reason);
      const orders = await ordersApi.getMine();
      set({ orders, isLoading: false, message: "Đã gửi yêu cầu trả hàng" });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không gửi được yêu cầu trả hàng",
      });
    }
  },

  async updateOrder(orderId, input) {
    set({ isLoading: true, message: "Đang cập nhật đơn hàng..." });
    try {
      await ordersApi.updateMine(orderId, input);
      const orders = await ordersApi.getMine();
      set({ orders, isLoading: false, message: "Đã cập nhật đơn hàng" });
    } catch (error) {
      set({
        isLoading: false,
        message:
          error instanceof Error ? error.message : "Không cập nhật được đơn hàng",
      });
    }
  },
}));
