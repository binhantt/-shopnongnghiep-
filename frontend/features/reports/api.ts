import { apiRequest } from "@/shared/api/http-client";

export interface RevenueMonthly {
  month: string;
  totalOrders: number;
  totalRevenue: number;
}

export interface RevenueByProduct {
  productId: string;
  productName: string;
  totalOrders: number;
  totalQuantitySold: number;
  totalRevenue: number;
  currentPrice: string | null;
  currentStock: number | null;
}

export interface RevenueSummary {
  totalRevenueAll: number;
  totalOrdersAll: number;
  totalItemsSold: number;
  totalProductsSold: number;
}

export const reportsApi = {
  getMonthly(month?: string): Promise<RevenueMonthly[]> {
    const params = month ? `?month=${encodeURIComponent(month)}` : "";
    return apiRequest<RevenueMonthly[]>(`/reports/revenue/monthly${params}`);
  },

  getProducts(limit = 50, offset = 0): Promise<RevenueByProduct[]> {
    return apiRequest<RevenueByProduct[]>(
      `/reports/revenue/products?limit=${limit}&offset=${offset}`,
    );
  },

  getSummary(): Promise<RevenueSummary> {
    return apiRequest<RevenueSummary>("/reports/revenue/summary");
  },

  refresh(): Promise<{ ok: true }> {
    return apiRequest<{ ok: true }>("/reports/refresh", { method: "POST" });
  },
};
