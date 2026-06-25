import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type {
  CategoryQueryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../dto/category.dto';
import type { CategoryEntity } from '../entities/category.entity';
import type { CategoryRepositoryPort } from './category-repository.port';

@Injectable()
export class CategoryRepository implements CategoryRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async searchCategories(input: CategoryQueryDto): Promise<CategoryEntity[]> {
    const query = this.getSearchQuery(input);
    const { rows } = await this.db.query<CategoryRow>(query.sql, query.values);

    return rows.map((row) => this.toCategory(row));
  }

  async getCategoryById(id: string): Promise<CategoryEntity | null> {
    const sql = `select ${this.getColumns()} from categories where id = $1 and deleted_at is null`;
    const { rows } = await this.db.query<CategoryRow>(sql, [id]);

    return rows[0] ? this.toCategory(rows[0]) : null;
  }

  async createCategory(input: CreateCategoryDto): Promise<CategoryEntity> {
    const sql = `insert into categories(parent_id,slug,name,description,image_url,sort_order,is_active,attributes)
      values ($1,$2,$3,$4,$5,$6,$7,$8) returning ${this.getColumns()}`;
    const { rows } = await this.db.query<CategoryRow>(
      sql,
      this.getCreateValues(input),
    );

    return this.toCategory(rows[0]);
  }

  async updateCategory(
    id: string,
    input: UpdateCategoryDto,
  ): Promise<CategoryEntity | null> {
    const sql = `update categories set ${this.getUpdateSet()} where id = $9 and deleted_at is null
      returning ${this.getColumns()}`;
    const { rows } = await this.db.query<CategoryRow>(sql, [
      ...this.getUpdateValues(input),
      id,
    ]);

    return rows[0] ? this.toCategory(rows[0]) : null;
  }

  async setDeletedCategory(id: string): Promise<void> {
    const sql =
      'update categories set deleted_at = now(), updated_at = now() where id = $1';

    await this.db.query(sql, [id]);
  }

  private getSearchQuery(input: CategoryQueryDto): QueryData {
    const values: unknown[] = [];
    const where = ['deleted_at is null'];

    this.setSearchWhere(input, values, where);
    this.setParentWhere(input, values, where);
    this.setActiveWhere(input, values, where);

    return {
      sql: this.getSearchSql(where, values.length),
      values: [...values, input.limit ?? 50, input.offset ?? 0],
    };
  }

  private setSearchWhere(
    input: CategoryQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.q) {
      return;
    }

    values.push(`%${input.q}%`);
    where.push(
      `(name ilike $${values.length} or slug ilike $${values.length})`,
    );
  }

  private setParentWhere(
    input: CategoryQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (input.parentId === undefined) {
      return;
    }

    values.push(input.parentId);
    where.push(`parent_id = $${values.length}`);
  }

  private setActiveWhere(
    input: CategoryQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (input.isActive === undefined) {
      return;
    }

    values.push(input.isActive);
    where.push(`is_active = $${values.length}`);
  }

  private getSearchSql(where: string[], count: number): string {
    return `select ${this.getColumns()} from categories where ${where.join(' and ')}
      order by sort_order asc, name asc limit $${count + 1} offset $${count + 2}`;
  }

  private getColumns(): string {
    return 'id,parent_id,slug,name,description,image_url,sort_order,is_active,attributes';
  }

  private getCreateValues(input: CreateCategoryDto): unknown[] {
    return [
      input.parentId ?? null,
      input.slug,
      input.name,
      input.description ?? null,
      input.imageUrl ?? null,
      input.sortOrder ?? 0,
      input.isActive ?? true,
      input.attributes ?? {},
    ];
  }

  private getUpdateValues(input: UpdateCategoryDto): unknown[] {
    return [
      input.parentId,
      input.slug,
      input.name,
      input.description,
      input.imageUrl,
      input.sortOrder,
      input.isActive,
      input.attributes,
    ];
  }

  private getUpdateSet(): string {
    return `parent_id = coalesce($1, parent_id), slug = coalesce($2, slug),
      name = coalesce($3, name), description = coalesce($4, description),
      image_url = coalesce($5, image_url), sort_order = coalesce($6, sort_order),
      is_active = coalesce($7, is_active), attributes = coalesce($8, attributes),
      updated_at = now()`;
  }

  private toCategory(row: CategoryRow): CategoryEntity {
    return {
      id: row.id,
      parentId: row.parent_id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      imageUrl: row.image_url,
      sortOrder: row.sort_order,
      isActive: row.is_active,
      attributes: row.attributes ?? {},
    };
  }
}

interface QueryData {
  sql: string;
  values: unknown[];
}

interface CategoryRow {
  id: string;
  parent_id: string | null;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  attributes: Record<string, unknown>;
}
