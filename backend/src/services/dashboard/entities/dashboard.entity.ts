export interface DashboardSummaryEntity {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalCustomers: number;
  ordersToday: number;
  revenueToday: number;
  newCustomersToday: number;
}

export interface DashboardRevenueEntity {
  date: string;
  revenue: number;
  orders: number;
}

export interface DashboardTopProductEntity {
  id: string;
  name: string;
  totalSold: number;
  revenue: number;
}

export interface DashboardRecentOrderEntity {
  id: string;
  code: string;
  customerName: string;
  total: number;
  status: string;
  createdAt: Date;
}
