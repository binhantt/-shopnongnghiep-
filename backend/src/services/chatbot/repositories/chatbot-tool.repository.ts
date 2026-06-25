import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.token';
import type {
  CategoryRow,
  ProductDetailRow,
  ProductImageRow,
  ProductSearchRow,
  StoreSummaryData,
} from '../entities/chatbot-tool.entity';
import type { ChatbotToolRepositoryPort } from './chatbot-tool-repository.port';

@Injectable()
export class ChatbotToolRepository implements ChatbotToolRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async searchProducts(input: {
    q?: string;
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    limit: number;
  }): Promise<ProductSearchRow[]> {
    const conditions: string[] = ['p.deleted_at is null'];
    const params: unknown[] = [];
    let idx = 1;

    if (input.q) {
      conditions.push(`(p.name ilike $${idx} or p.sku ilike $${idx})`);
      params.push(`%${input.q}%`);
      idx++;
    }
    if (input.categoryId) {
      conditions.push(`p.category_id = $${idx}`);
      params.push(input.categoryId);
      idx++;
    }
    if (input.minPrice !== undefined) {
      conditions.push(`p.price >= $${idx}`);
      params.push(input.minPrice);
      idx++;
    }
    if (input.maxPrice !== undefined) {
      conditions.push(`p.price <= $${idx}`);
      params.push(input.maxPrice);
      idx++;
    }

    params.push(input.limit);

    const { rows } = await this.db.query<ProductSearchRow>(
      `select p.id, p.name, p.price, p.stock_quantity, p.status, p.short_description,
              c.name as category_name,
              (select pi.image_url from product_images pi
               where pi.product_id = p.id and pi.deleted_at is null
               order by pi.sort_order asc, pi.is_primary desc limit 1) as image_url
       from products p
       left join categories c on c.id = p.category_id and c.deleted_at is null
       where ${conditions.join(' and ')}
       order by p.updated_at desc
       limit $${idx}`,
      params,
    );

    return rows;
  }

  async getProductDetails(productId: string): Promise<ProductDetailRow | null> {
    const { rows } = await this.db.query<ProductDetailRow>(
      `select p.id, p.name, p.price, p.stock_quantity, p.status,
              p.short_description, p.origin, p.sku,
              c.name as category_name,
              pd.description as detail_description,
              pd.usage_guide, pd.warranty_policy
       from products p
       left join categories c on c.id = p.category_id and c.deleted_at is null
       left join product_details pd on pd.product_id = p.id and pd.deleted_at is null
       where p.id = $1 and p.deleted_at is null`,
      [productId],
    );

    return rows[0] ?? null;
  }

  async getProductImages(productId: string): Promise<ProductImageRow[]> {
    const { rows } = await this.db.query<ProductImageRow>(
      `select image_url, alt_text from product_images
       where product_id = $1 and deleted_at is null
       order by sort_order asc limit 5`,
      [productId],
    );

    return rows;
  }

  async getActiveCategories(): Promise<CategoryRow[]> {
    const { rows } = await this.db.query<CategoryRow>(
      `select id, name, description, image_url from categories
       where deleted_at is null and is_active = true
       order by sort_order asc, name asc`,
    );

    return rows;
  }

  async getStoreSummary(): Promise<StoreSummaryData> {
    const [productCount, categoryCount, activeProducts, recent, categories] = await Promise.all([
      this.db.query<{ count: string }>(
        `select count(*)::text as count from products where deleted_at is null`,
      ),
      this.db.query<{ count: string }>(
        `select count(*)::text as count from categories where deleted_at is null and is_active = true`,
      ),
      this.db.query<{ count: string }>(
        `select count(*)::text as count from products where deleted_at is null and status = 'active'`,
      ),
      this.db.query<{ id: string; name: string; price: string; category_name: string; image_url: string }>(
        `select p.id, p.name, p.price, c.name as category_name,
                (select pi.image_url from product_images pi
                 where pi.product_id = p.id and pi.deleted_at is null
                 order by pi.sort_order asc, pi.is_primary desc limit 1) as image_url
         from products p
         left join categories c on c.id = p.category_id and c.deleted_at is null
         where p.deleted_at is null and p.status = 'active'
         order by p.updated_at desc limit 10`,
      ),
      this.db.query<{ name: string }>(
        `select name from categories where deleted_at is null and is_active = true order by name`,
      ),
    ]);

    return {
      totalProducts: Number(productCount.rows[0]?.count ?? 0),
      activeProducts: Number(activeProducts.rows[0]?.count ?? 0),
      totalCategories: Number(categoryCount.rows[0]?.count ?? 0),
      recentProducts: recent.rows.map((r) => ({
        id: r.id,
        name: r.name,
        price: Number(r.price).toLocaleString('vi-VN') + 'đ',
        category: r.category_name ?? '',
        imageUrl: r.image_url ?? '',
      })),
      categoryNames: categories.rows.map((r) => r.name),
    };
  }
}
