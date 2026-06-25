import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Abac } from '../../identity/guards/abac.decorator';
import { AbacGuard } from '../../identity/guards/abac.guard';
import { ReportRepository } from '../repositories/report.repository';
import type {
  RevenueByProduct,
  RevenueMonthly,
  RevenueSummary,
} from '../entities/report.entity';

@UseGuards(AbacGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly repo: ReportRepository) {}

  @Get('revenue/monthly')
  @Abac('read', 'reports')
  async getMonthlyRevenue(
    @Query('month') month?: string,
  ): Promise<RevenueMonthly[]> {
    return this.repo.getMonthlyRevenue(month);
  }

  @Get('revenue/products')
  @Abac('read', 'reports')
  async getProductRevenue(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<RevenueByProduct[]> {
    return this.repo.getProductRevenue(
      limit ? Math.min(Number(limit), 100) : 20,
      offset ? Number(offset) : 0,
    );
  }

  @Get('revenue/summary')
  @Abac('read', 'reports')
  async getSummary(): Promise<RevenueSummary> {
    return this.repo.getSummary();
  }

  @Post('refresh')
  @Abac('read', 'reports')
  async refreshAll(): Promise<{ ok: true }> {
    await Promise.all([
      this.repo.refreshMonthly(),
      this.repo.refreshByProduct(),
      this.repo.refreshSummary(),
    ]);
    return { ok: true };
  }
}
