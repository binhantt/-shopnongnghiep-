import { Inject, Injectable, Logger } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type {
  RevenueByProduct,
  RevenueMonthly,
  RevenueSummary,
} from '../entities/report.entity';

const RELATION_NOT_FOUND = '42P01'; // PostgreSQL: relation does not exist

@Injectable()
export class ReportRepository {
  private readonly logger = new Logger(ReportRepository.name);

  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async getMonthlyRevenue(
    yearMonth?: string,
  ): Promise<RevenueMonthly[]> {
    try {
      if (yearMonth) {
        const sql = `select month, total_orders, total_revenue
          from mv_revenue_monthly
          where month = $1::timestamptz
          order by month desc`;
        const { rows } = await this.db.query<MonthlyRow>(sql, [yearMonth]);
        return rows.map((r) => this.toMonthly(r));
      }

      const sql = `select month, total_orders, total_revenue
        from mv_revenue_monthly
        order by month desc
        limit 12`;
      const { rows } = await this.db.query<MonthlyRow>(sql);
      return rows.map((r) => this.toMonthly(r));
    } catch (error: unknown) {
      this.logError(error, 'mv_revenue_monthly');
      return [];
    }
  }

  async getProductRevenue(
    limit = 20,
    offset = 0,
  ): Promise<RevenueByProduct[]> {
    try {
      const sql = `select product_id, product_name, total_orders,
        total_quantity_sold, total_revenue, current_price, current_stock
        from mv_revenue_by_product
        order by total_revenue desc
        limit $1 offset $2`;
      const { rows } = await this.db.query<ProductRow>(sql, [limit, offset]);
      return rows.map((r) => this.toProduct(r));
    } catch (error: unknown) {
      this.logError(error, 'mv_revenue_by_product');
      return [];
    }
  }

  async getSummary(): Promise<RevenueSummary> {
    try {
      const sql = `select total_revenue_all, total_orders_all,
        total_items_sold, total_products_sold
        from mv_revenue_summary`;
      const { rows } = await this.db.query<SummaryRow>(sql);
      return rows[0]
        ? this.toSummary(rows[0])
        : { totalRevenueAll: 0, totalOrdersAll: 0, totalItemsSold: 0, totalProductsSold: 0 };
    } catch (error: unknown) {
      this.logError(error, 'mv_revenue_summary');
      return { totalRevenueAll: 0, totalOrdersAll: 0, totalItemsSold: 0, totalProductsSold: 0 };
    }
  }

  async refreshMonthly(): Promise<void> {
    try {
      await this.db.query('refresh materialized view concurrently mv_revenue_monthly');
    } catch (error: unknown) {
      this.logger.warn(`refresh mv_revenue_monthly failed: ${(error as Error).message}`);
    }
  }

  async refreshByProduct(): Promise<void> {
    try {
      await this.db.query('refresh materialized view concurrently mv_revenue_by_product');
    } catch (error: unknown) {
      this.logger.warn(`refresh mv_revenue_by_product failed: ${(error as Error).message}`);
    }
  }

  async refreshSummary(): Promise<void> {
    try {
      await this.db.query('refresh materialized view concurrently mv_revenue_summary');
    } catch (error: unknown) {
      this.logger.warn(`refresh mv_revenue_summary failed: ${(error as Error).message}`);
    }
  }

  private logError(error: unknown, name: string): void {
    const err = error as { code?: string; message?: string };
    if (err.code === RELATION_NOT_FOUND) {
      this.logger.warn(
        `Materialized view "${name}" chưa được tạo. Chạy migration 040_revenue_views.sql trước.`,
      );
    } else {
      this.logger.error(`${name} query failed: ${err.message ?? error}`);
    }
  }

  private toMonthly(r: MonthlyRow): RevenueMonthly {
    return {
      month: r.month,
      totalOrders: Number(r.total_orders),
      totalRevenue: Number(r.total_revenue),
    };
  }

  private toProduct(r: ProductRow): RevenueByProduct {
    return {
      productId: r.product_id,
      productName: r.product_name,
      totalOrders: Number(r.total_orders),
      totalQuantitySold: Number(r.total_quantity_sold),
      totalRevenue: Number(r.total_revenue),
      currentPrice: r.current_price,
      currentStock: r.current_stock != null ? Number(r.current_stock) : null,
    };
  }

  private toSummary(r: SummaryRow): RevenueSummary {
    return {
      totalRevenueAll: Number(r.total_revenue_all),
      totalOrdersAll: Number(r.total_orders_all),
      totalItemsSold: Number(r.total_items_sold),
      totalProductsSold: Number(r.total_products_sold),
    };
  }
}

interface MonthlyRow {
  month: string;
  total_orders: string;
  total_revenue: string;
}

interface ProductRow {
  product_id: string;
  product_name: string;
  total_orders: string;
  total_quantity_sold: string;
  total_revenue: string;
  current_price: string | null;
  current_stock: number | null;
}

interface SummaryRow {
  total_revenue_all: string;
  total_orders_all: string;
  total_items_sold: string;
  total_products_sold: string;
}
