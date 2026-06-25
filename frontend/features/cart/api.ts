import { apiRequest } from "@/shared/api/http-client";
import type { Cart, CheckoutInput } from "./types";
import type { Order } from "@/features/orders/types";

export const cartApi = {
  getMine(): Promise<Cart> {
    return apiRequest<Cart>("/cart/me");
  },

  addItem(productId: string, quantity = 1): Promise<Cart> {
    return apiRequest<Cart>("/cart/me/items", {
      method: "POST",
      body: { productId, quantity },
    });
  },

  updateItem(itemId: string, quantity: number): Promise<Cart> {
    return apiRequest<Cart>(`/cart/me/items/${itemId}`, {
      method: "PATCH",
      body: { quantity },
    });
  },

  async deleteItem(itemId: string): Promise<void> {
    await apiRequest<{ ok: true }>(`/cart/me/items/${itemId}`, {
      method: "DELETE",
    });
  },

  checkout(input: CheckoutInput): Promise<Order> {
    return apiRequest<Order>("/cart/me/checkout", {
      method: "POST",
      body: input,
    });
  },
};
