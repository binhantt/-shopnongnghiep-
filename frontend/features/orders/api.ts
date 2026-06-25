import { apiRequest } from "@/shared/api/http-client";
import type { Order, UpdateOrderInput } from "./types";

export const ordersApi = {
  cancelMine(orderId: string, reason: string): Promise<Order> {
    return apiRequest<Order>(`/orders/me/${orderId}/cancel`, {
      body: { reason },
      method: "POST",
    });
  },

  getMine(): Promise<Order[]> {
    return apiRequest<Order[]>("/orders/me?include=items");
  },

  returnMine(orderId: string, reason: string): Promise<Order> {
    return apiRequest<Order>(`/orders/me/${orderId}/return`, {
      body: { reason },
      method: "POST",
    });
  },

  updateMine(orderId: string, input: UpdateOrderInput): Promise<Order> {
    return apiRequest<Order>(`/orders/me/${orderId}`, {
      body: input,
      method: "PATCH",
    });
  },
};
