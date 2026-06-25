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
