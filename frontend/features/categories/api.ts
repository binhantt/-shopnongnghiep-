import { apiRequest } from "@/shared/api/http-client";
import type { Category } from "./types";

export const categoriesApi = {
  getAll(): Promise<Category[]> {
    return apiRequest<Category[]>("/categories?isActive=true&limit=100");
  },
};
