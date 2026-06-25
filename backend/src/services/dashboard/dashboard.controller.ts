import { Controller, DefaultValuePipe, Get, Inject, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { Abac } from '../identity/guards/abac.decorator';
import { AbacGuard } from '../identity/guards/abac.guard';
import type { DashboardDateRangeDto, DashboardQueryDto } from './dto/dashboard.dto';
import type {
  DashboardRecentOrderEntity,
  DashboardRevenueEntity,
  DashboardSummaryEntity,
  DashboardTopProductEntity,
} from './entities/dashboard.entity';
import { DashboardQueryPipe } from './pipes/dashboard-query.pipe';
import { DASHBOARD_REPOSITORY } from './repositories/dashboard-repository.port';
import type { DashboardRepositoryPort } from './repositories/dashboard-repository.port';

@Controller('dashboard')
@UseGuards(AbacGuard)
export class DashboardController {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly repo: DashboardRepositoryPort,
  ) {}

  @Get('summary')
  @Abac('search', 'dashboard')
  getSummary(): Promise<DashboardSummaryEntity> {
    return this.repo.getSummary();
  }

  @Get('revenue')
  @Abac('search', 'dashboard')
  getRevenue(
    @Query(DashboardQueryPipe) query: DashboardQueryDto,
  ): Promise<DashboardRevenueEntity[]> {
    const range = this.toRange(query);

    return this.repo.getRevenue(range);
  }

  @Get('top-products')
  @Abac('search', 'dashboard')
  getTopProducts(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<DashboardTopProductEntity[]> {
    return this.repo.getTopProducts(Math.min(limit, 100));
  }

  @Get('recent-orders')
  @Abac('search', 'dashboard')
  getRecentOrders(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<DashboardRecentOrderEntity[]> {
    return this.repo.getRecentOrders(Math.min(limit, 100));
  }

  private toRange(query: DashboardQueryDto): DashboardDateRangeDto {
    const now = new Date();
    const to = query.to || now.toISOString().split('T')[0];

    if (query.from) {
      return { from: query.from, to };
    }

    // Default: last 30 days
    const from = new Date(now);
    from.setDate(from.getDate() - 30);

    return { from: from.toISOString().split('T')[0], to };
  }
}
