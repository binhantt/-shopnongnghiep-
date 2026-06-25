import { apiRequest } from "@/shared/api/http-client";
import type { Review, ReviewStats } from "./types";

export const reviewsApi = {
  getByProduct(
    productId: string,
    params?: { limit?: number; offset?: number },
  ): Promise<Review[]> {
    const search = new URLSearchParams();
    if (params?.limit) search.set("limit", String(params.limit));
    if (params?.offset) search.set("offset", String(params.offset));
    const qs = search.toString();

    return apiRequest<Review[]>(
      `/products/${productId}/reviews${qs ? `?${qs}` : ""}`,
    );
  },

  getStats(productId: string): Promise<ReviewStats> {
    return apiRequest<ReviewStats>(
      `/products/${productId}/reviews/stats`,
    );
  },

  create(
    productId: string,
    data: { rating: number; comment?: string | null; image?: string | null },
  ): Promise<Review> {
    return apiRequest<Review>(`/products/${productId}/reviews`, {
      method: "POST",
      body: data,
    });
  },

  delete(productId: string, reviewId: string): Promise<{ ok: true }> {
    return apiRequest<{ ok: true }>(
      `/products/${productId}/reviews/${reviewId}`,
      { method: "DELETE" },
    );
  },
};
