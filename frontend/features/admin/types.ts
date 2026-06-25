import type { Category } from "@/features/categories/types";
import type { Order } from "@/features/orders/types";
import type { Product } from "@/features/products/types";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  provider: "email" | "google";
  attributes: Record<string, unknown>;
  isActive: boolean;
  roles: AdminRole[];
}

export interface AdminRole {
  id: string;
  code: string;
  name: string;
  attributes: Record<string, unknown>;
  createdAt: string;
}

export interface AdminDashboardData {
  categories: Category[];
  orders: Order[];
  products: Product[];
  users: AdminUser[];
}
