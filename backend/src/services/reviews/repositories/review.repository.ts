import { Inject, Injectable, Logger } from '@nestjs/common';
import { Pool, QueryResult } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type { CreateReviewDto, ReviewQueryDto } from '../dto/review.dto';
import type { ReviewRepositoryPort } from './review-repository.port';
import type { ReviewEntity } from '../entities/review.entity';

@Injectable()
export class ReviewRepository implements ReviewRepositoryPort {
  private readonly logger = new Logger(ReviewRepository.name);

  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async searchReviews(input: ReviewQueryDto): Promise<ReviewEntity[]> {
    const values: unknown[] = [input.productId];
    let limit = input.limit ?? 20;
    let offset = input.offset ?? 0;
    if (limit < 1) limit = 1;
    if (limit > 100) limit = 100;
    if (offset < 0) offset = 0;

    const sql = `select r.id, r.product_id, r.user_id, r.rating, r.comment,
      r.image_url, r.is_verified, r.created_at, r.updated_at, u.full_name as user_name
      from product_reviews r
      left join users u on u.id = r.user_id
      where r.product_id = $1 and r.deleted_at is null
      order by r.created_at desc
      limit $2 offset $3`;

    const { rows } = await this.trace(sql, [
      ...values,
      limit,
      offset,
    ]);

    return rows.map((row) => this.toReview(row));
  }

  async getReviewById(id: string): Promise<ReviewEntity | null> {
    const sql = `select r.id, r.product_id, r.user_id, r.rating, r.comment,
      r.image_url, r.is_verified, r.created_at, r.updated_at, u.full_name as user_name
      from product_reviews r
      left join users u on u.id = r.user_id
      where r.id = $1 and r.deleted_at is null`;

    const { rows } = await this.trace(sql, [id]);

    return rows[0] ? this.toReview(rows[0]) : null;
  }

  async getUserReviewForProduct(
    userId: string,
    productId: string,
  ): Promise<ReviewEntity | null> {
    const sql = `select r.id, r.product_id, r.user_id, r.rating, r.comment,
      r.image_url, r.is_verified, r.created_at, r.updated_at, u.full_name as user_name
      from product_reviews r
      left join users u on u.id = r.user_id
      where r.user_id = $1 and r.product_id = $2 and r.deleted_at is null`;

    const { rows } = await this.trace(sql, [userId, productId]);

    return rows[0] ? this.toReview(rows[0]) : null;
  }

  async createReview(
    userId: string,
    input: CreateReviewDto,
  ): Promise<ReviewEntity> {
    const sql = `insert into product_reviews (product_id, user_id, rating, comment, image_url)
      values ($1, $2, $3, $4, $5)
      returning id, product_id, user_id, rating, comment, image_url, is_verified, created_at, updated_at`;

    const { rows } = await this.trace(sql, [
      input.productId,
      userId,
      input.rating,
      input.comment ?? null,
      input.imageUrl ?? null,
    ]);

    return this.toReview(rows[0]);
  }

  async setDeletedReview(id: string): Promise<void> {
    const sql = `update product_reviews set deleted_at = now(), updated_at = now()
      where id = $1 and deleted_at is null`;

    await this.trace(sql, [id]);
  }

  async getAverageRating(
    productId: string,
  ): Promise<{ average: number; count: number }> {
    const sql = `select coalesce(avg(rating), 0)::numeric(3,2) as average,
      count(*)::int as count
      from product_reviews
      where product_id = $1 and deleted_at is null`;

    const { rows } = await this.trace(sql, [
      productId,
    ]);

    return {
      average: Number(rows[0]?.average ?? 0),
      count: rows[0]?.count ?? 0,
    };
  }

  // ── Query tracer ───────────────────────────────────────────────
  // Bật/tắt trace bằng biến môi trường DB_TRACE=true
  // Kết quả: log execution time (ms) + EXPLAIN ANALYZE plan

  private async trace(
    sql: string,
    values: unknown[],
  ): Promise<QueryResult> {
    const start = Date.now();

    // Chạy EXPLAIN ANALYZE song song nếu DB_TRACE bật
    if (process.env.DB_TRACE === 'true') {
      const planSql = `explain (analyze, buffers, format text) ${sql}`;
      try {
        const plan = await this.db.query<{ 'QUERY PLAN': string }>(planSql, values);
        const elapsed = Date.now() - start;
        this.logger.log(`── Query (${elapsed}ms) ──────────────────────`);
        plan.rows.forEach((r) => this.logger.log(r['QUERY PLAN']));
        this.logger.log(`──────────────────────────────────────────`);
      } catch {
        // fallback: EXPLAIN đơn giản nếu ANALYZE không hợp lệ
        const planSql = `explain (format text) ${sql}`;
        const plan = await this.db.query<{ 'QUERY PLAN': string }>(planSql, values);
        const elapsed = Date.now() - start;
        this.logger.log(`── Query (${elapsed}ms) ──────────────────────`);
        plan.rows.forEach((r) => this.logger.log(r['QUERY PLAN']));
        this.logger.log(`──────────────────────────────────────────`);
      }
    }

    // Chạy query thật
    const result = await this.db.query(sql, values);
    const elapsed = Date.now() - start;

    if (process.env.DB_TRACE !== 'true') {
      // Log nhanh: chỉ in thời gian nếu không bật trace
      this.logger.debug(`query ${elapsed}ms`);
    }

    return result;
  }

  private toReview(row: ReviewRow): ReviewEntity {
    return {
      id: row.id,
      productId: row.product_id,
      userId: row.user_id,
      rating: row.rating,
      comment: row.comment,
      imageUrl: row.image_url,
      isVerified: row.is_verified,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      userName: row.user_name ?? undefined,
    };
  }
}

interface ReviewRow {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  image_url: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  user_name: string | null;
}
