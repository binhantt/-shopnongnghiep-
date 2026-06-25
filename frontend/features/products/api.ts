import { apiRequest } from "@/shared/api/http-client";
import type { Product } from "./types";

export const productsApi = {
  getFeatured(categoryId?: string, searchQuery?: string): Promise<Product[]> {
    const params = new URLSearchParams({
      include: "images,reviews",
      limit: "100",
      status: "active",
    });

    if (categoryId) {
      params.set("categoryId", categoryId);
    }

    if (searchQuery) {
      params.set("q", searchQuery);
    }

    return apiRequest<Product[]>(`/products?${params.toString()}`);
  },

  getProduct(id: string): Promise<Product> {
    return apiRequest<Product>(`/products/${id}?include=images,detail,reviews`);
  },

  getBestSelling(limit = 8): Promise<Product[]> {
    return apiRequest<Product[]>(`/products/best-selling?limit=${limit}&include=images`);
  },
};
