import { apiRequest } from "@/shared/api/http-client";
import type { Category } from "@/features/categories/types";
import type { Order } from "@/features/orders/types";
import type { Product } from "@/features/products/types";
import type { AdminDashboardData, AdminUser } from "./types";

export const adminApi = {
  async getDashboard(): Promise<AdminDashboardData> {
    const [categories, orders, products, users] = await Promise.all([
      apiRequest<Category[]>("/categories?limit=100"),
      apiRequest<Order[]>("/orders?include=items&limit=100"),
      apiRequest<Product[]>("/products?include=images&limit=100"),
      apiRequest<AdminUser[]>("/users?limit=100"),
    ]);

    return { categories, orders, products, users };
  },
};
