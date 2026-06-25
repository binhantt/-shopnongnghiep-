import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type { DashboardDateRangeDto } from '../dto/dashboard.dto';
import type {
  DashboardRecentOrderEntity,
  DashboardRevenueEntity,
  DashboardSummaryEntity,
  DashboardTopProductEntity,
} from '../entities/dashboard.entity';
import type { DashboardRepositoryPort } from './dashboard-repository.port';

@Injectable()
export class DashboardRepository implements DashboardRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async getSummary(): Promise<DashboardSummaryEntity> {
    const sql = `
      select
        (select count(*) from orders where deleted_at is null) as total_orders,
        (select coalesce(sum(total_amount), 0) from orders where deleted_at is null and status = 'delivered') as total_revenue,
        (select count(*) from products where deleted_at is null and status = 'active') as total_products,
        (select count(*) from users where deleted_at is null and is_active = true) as total_customers,
        (select count(*) from orders where deleted_at is null and created_at::date = current_date) as orders_today,
        (select coalesce(sum(total_amount), 0) from orders where deleted_at is null and status = 'delivered' and created_at::date = current_date) as revenue_today,
        (select count(*) from users where deleted_at is null and created_at::date = current_date) as new_customers_today
    `;

    const { rows } = await this.db.query<DashboardSummaryRow>(sql);

    return this.toSummary(rows[0]);
  }

  async getRevenue(range: DashboardDateRangeDto): Promise<DashboardRevenueEntity[]> {
    const sql = `
      select
        created_at::date as date,
        count(*)::int as orders,
        coalesce(sum(total_amount), 0) as revenue
      from orders
      where deleted_at is null
        and status = 'delivered'
        and created_at::date >= $1::date
        and created_at::date <= $2::date
      group by created_at::date
      order by created_at::date
    `;

    const { rows } = await this.db.query<DashboardRevenueRow>(sql, [
      range.from,
      range.to,
    ]);

    return rows.map((row) => ({
      date: row.date,
      revenue: Number(row.revenue),
      orders: row.orders,
    }));
  }

  async getTopProducts(limit: number): Promise<DashboardTopProductEntity[]> {
    const sql = `
      select
        p.id,
        p.name,
        sum(oi.quantity)::int as total_sold,
        coalesce(sum(oi.total_price), 0) as revenue
      from order_items oi
      join orders o on o.id = oi.order_id and o.deleted_at is null and o.status = 'delivered'
      join products p on p.id = oi.product_id and p.deleted_at is null
      where oi.deleted_at is null
      group by p.id, p.name
      order by total_sold desc
      limit $1
    `;

    const { rows } = await this.db.query<DashboardTopProductRow>(sql, [limit]);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      totalSold: row.total_sold,
      revenue: Number(row.revenue),
    }));
  }

  async getRecentOrders(limit: number): Promise<DashboardRecentOrderEntity[]> {
    const sql = `
      select
        o.id,
        o.order_code as code,
        o.customer_name as customer_name,
        o.total_amount as total,
        o.status,
        o.created_at
      from orders o
      where o.deleted_at is null
      order by o.created_at desc
      limit $1
    `;

    const { rows } = await this.db.query<DashboardRecentOrderRow>(sql, [limit]);

    return rows.map((row) => ({
      id: row.id,
      code: row.code,
      customerName: row.customer_name,
      total: Number(row.total),
      status: row.status,
      createdAt: row.created_at,
    }));
  }

  private toSummary(row: DashboardSummaryRow): DashboardSummaryEntity {
    return {
      totalOrders: Number(row.total_orders),
      totalRevenue: Number(row.total_revenue),
      totalProducts: Number(row.total_products),
      totalCustomers: Number(row.total_customers),
      ordersToday: Number(row.orders_today),
      revenueToday: Number(row.revenue_today),
      newCustomersToday: Number(row.new_customers_today),
    };
  }
}

interface DashboardSummaryRow {
  total_orders: string;
  total_revenue: string;
  total_products: string;
  total_customers: string;
  orders_today: string;
  revenue_today: string;
  new_customers_today: string;
}

interface DashboardRevenueRow {
  date: string;
  orders: number;
  revenue: string;
}

interface DashboardTopProductRow {
  id: string;
  name: string;
  total_sold: number;
  revenue: string;
}

interface DashboardRecentOrderRow {
  id: string;
  code: string;
  customer_name: string;
  total: string;
  status: string;
  created_at: Date;
}
