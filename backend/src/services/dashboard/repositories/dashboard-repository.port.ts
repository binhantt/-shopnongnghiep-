import type {
  DashboardRecentOrderEntity,
  DashboardRevenueEntity,
  DashboardSummaryEntity,
  DashboardTopProductEntity,
} from '../entities/dashboard.entity';
import type { DashboardDateRangeDto } from '../dto/dashboard.dto';

export const DASHBOARD_REPOSITORY = Symbol('DASHBOARD_REPOSITORY');

export interface DashboardRepositoryPort {
  getSummary(): Promise<DashboardSummaryEntity>;
  getRevenue(range: DashboardDateRangeDto): Promise<DashboardRevenueEntity[]>;
  getTopProducts(limit: number): Promise<DashboardTopProductEntity[]>;
  getRecentOrders(limit: number): Promise<DashboardRecentOrderEntity[]>;
}
