import { Inject, Injectable } from '@nestjs/common';
import { Pool, PoolClient } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type {
  CreateProductDto,
  ProductImageInput,
  ProductQueryDto,
  UpdateProductDto,
} from '../dto/product.dto';
import type { ProductRepositoryPort } from './product-repository.port';
import type {
  ProductDetailEntity,
  ProductEntity,
  ProductImageEntity,
} from '../entities/product.entity';

@Injectable()
export class ProductRepository implements ProductRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async searchProducts(input: ProductQueryDto): Promise<ProductEntity[]> {
    const query = this.getSearchQuery(input);
    const { rows } = await this.db.query<ProductRow>(query.sql, query.values);
    const products = rows.map((row) => this.toProduct(row));

    return this.includeProducts(products, input.include ?? []);
  }

  async getProductById(
    id: string,
    include: string[],
  ): Promise<ProductEntity | null> {
    const sql = `select ${this.getColumns()} from products where id = $1 and deleted_at is null`;
    const { rows } = await this.db.query<ProductRow>(sql, [id]);

    return rows[0]
      ? (await this.includeProducts([this.toProduct(rows[0])], include))[0]
      : null;
  }

  async createProduct(input: CreateProductDto): Promise<ProductEntity> {
    const client = await this.db.connect();

    try {
      return await this.createProductTransaction(client, input);
    } finally {
      client.release();
    }
  }

  async updateProduct(
    id: string,
    input: UpdateProductDto,
  ): Promise<ProductEntity> {
    const client = await this.db.connect();

    try {
      return await this.updateProductTransaction(client, id, input);
    } finally {
      client.release();
    }
  }

  async addProductImage(productId: string, imageUrl: string): Promise<void> {
    const sql = `insert into product_images(product_id,image_url,sort_order,is_primary)
      values ($1,$2,$3,$4)`;
    const count = await this.getImageCount(productId);

    await this.db.query(sql, [productId, imageUrl, count, count === 0]);
  }

  async setDeletedProductImage(
    productId: string,
    imageId: string,
  ): Promise<void> {
    const sql = `update product_images set deleted_at = now(), updated_at = now()
      where id = $1 and product_id = $2 and deleted_at is null`;

    await this.db.query(sql, [imageId, productId]);
    await this.ensurePrimaryImage(productId);
  }

  async setDeletedProduct(id: string): Promise<void> {
    const sql =
      'update products set deleted_at = now(), updated_at = now() where id = $1';

    await this.db.query(sql, [id]);
  }

  private async getImageCount(productId: string): Promise<number> {
    const sql =
      'select count(*)::int as count from product_images where product_id = $1 and deleted_at is null';
    const { rows } = await this.db.query<{ count: number }>(sql, [productId]);

    return rows[0]?.count ?? 0;
  }

  private async ensurePrimaryImage(productId: string): Promise<void> {
    const sql = `with active_images as (
        select id from product_images
        where product_id = $1 and deleted_at is null
        order by is_primary desc, sort_order asc, created_at asc
      ), has_primary as (
        select 1 from product_images
        where product_id = $1 and is_primary = true and deleted_at is null
      )
      update product_images set is_primary = true, updated_at = now()
      where id = (select id from active_images limit 1)
        and not exists (select 1 from has_primary)`;

    await this.db.query(sql, [productId]);
  }

  private async createProductTransaction(
    client: PoolClient,
    input: CreateProductDto,
  ): Promise<ProductEntity> {
    await client.query('begin');
    const product = await this.insertProduct(client, input);
    await this.setDetail(client, product.id, input.detail);
    await this.setImages(client, product.id, input.images ?? []);
    await client.query('commit');

    return this.getProductById(product.id, [
      'detail',
      'images',
    ]) as Promise<ProductEntity>;
  }

  private async updateProductTransaction(
    client: PoolClient,
    id: string,
    input: UpdateProductDto,
  ): Promise<ProductEntity> {
    await client.query('begin');
    const product = await this.updateProductRow(client, id, input);
    await this.setDetail(client, id, input.detail);
    await this.setImages(client, id, input.images);
    await client.query('commit');

    return this.getProductById(product.id, [
      'detail',
      'images',
    ]) as Promise<ProductEntity>;
  }

  private async insertProduct(
    client: PoolClient,
    input: CreateProductDto,
  ): Promise<ProductEntity> {
    const sql = `insert into products(sku,slug,name,short_description,category_id,price,stock_quantity,origin,status,attributes)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning ${this.getColumns()}`;
    const values = this.getCreateValues(input);
    const { rows } = await client.query<ProductRow>(sql, values);

    return this.toProduct(rows[0]);
  }

  private async updateProductRow(
    client: PoolClient,
    id: string,
    input: UpdateProductDto,
  ): Promise<ProductEntity> {
    const sql = `update products set ${this.getUpdateSet()} where id = $11 and deleted_at is null
      returning ${this.getColumns()}`;
    const { rows } = await client.query<ProductRow>(sql, [
      ...this.getUpdateValues(input),
      id,
    ]);

    return this.toProduct(rows[0]);
  }

  private async setDetail(
    client: PoolClient,
    productId: string,
    detail?: ProductDetailEntity,
  ): Promise<void> {
    if (!detail) {
      return;
    }

    await client.query(
      this.getUpsertDetailSql(),
      this.getDetailValues(productId, detail),
    );
  }

  private async setImages(
    client: PoolClient,
    productId: string,
    images?: ProductImageInput[],
  ): Promise<void> {
    if (!images) {
      return;
    }

    await client.query(
      'update product_images set deleted_at = now() where product_id = $1',
      [productId],
    );
    await Promise.all(
      images.map((image) => this.insertImage(client, productId, image)),
    );
  }

  private async insertImage(
    client: PoolClient,
    productId: string,
    image: ProductImageInput,
  ): Promise<void> {
    const sql = `insert into product_images(product_id,image_url,alt_text,sort_order,is_primary)
      values ($1,$2,$3,$4,$5)`;

    await client.query(sql, [
      productId,
      image.imageUrl,
      image.altText,
      image.sortOrder,
      image.isPrimary,
    ]);
  }

  private async includeProducts(
    products: ProductEntity[],
    include: string[],
  ): Promise<ProductEntity[]> {
    await this.includeDetails(products, include);
    await this.includeImages(products, include);
    await this.includeReviewStats(products, include);

    return products;
  }

  private async includeDetails(
    products: ProductEntity[],
    include: string[],
  ): Promise<void> {
    if (!include.includes('detail') || products.length === 0) {
      return;
    }

    const details = await this.getDetails(
      products.map((product) => product.id),
    );
    products.forEach(
      (product) => (product.detail = details.get(product.id) ?? null),
    );
  }

  private async includeImages(
    products: ProductEntity[],
    include: string[],
  ): Promise<void> {
    if (!include.includes('images') || products.length === 0) {
      return;
    }

    const images = await this.getImages(products.map((product) => product.id));
    products.forEach(
      (product) => (product.images = images.get(product.id) ?? []),
    );
  }

  private async includeReviewStats(
    products: ProductEntity[],
    include: string[],
  ): Promise<void> {
    if (!include.includes('reviews') || products.length === 0) {
      return;
    }

    const ids = products.map((p) => p.id);
    const sql = `select product_id, coalesce(avg(rating), 0)::numeric(3,2) as average,
      count(*)::int as count
      from product_reviews
      where product_id = any($1) and deleted_at is null
      group by product_id`;

    const { rows } = await this.db.query<{
      product_id: string;
      average: string;
      count: number;
    }>(sql, [ids]);

    const map = new Map(rows.map((r) => [r.product_id, r]));
    products.forEach((product) => {
      const stats = map.get(product.id);
      if (stats) {
        product.averageRating = Number(stats.average);
        product.reviewCount = stats.count;
      }
    });
  }

  private async getDetails(
    ids: string[],
  ): Promise<Map<string, ProductDetailEntity>> {
    const sql = `select product_id,description,usage_guide,warranty_policy,specification
      from product_details where product_id = any($1) and deleted_at is null`;
    const { rows } = await this.db.query<ProductDetailRow>(sql, [ids]);

    return new Map(rows.map((row) => [row.product_id, this.toDetail(row)]));
  }

  private async getImages(
    ids: string[],
  ): Promise<Map<string, ProductImageEntity[]>> {
    const sql = `select id,product_id,image_url,alt_text,sort_order,is_primary
      from product_images where product_id = any($1) and deleted_at is null order by sort_order asc`;
    const { rows } = await this.db.query<ProductImageRow>(sql, [ids]);

    return this.toImageMap(rows);
  }

  private getSearchQuery(input: ProductQueryDto): QueryData {
    const values: unknown[] = [];
    const where = ['deleted_at is null'];

    this.setSearchWhere(input, values, where);
    this.setCategoryWhere(input, values, where);
    this.setStatusWhere(input, values, where);

    return {
      sql: this.getSearchSql(where, values.length),
      values: [...values, input.limit ?? 20, input.offset ?? 0],
    };
  }

  private setSearchWhere(
    input: ProductQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.q) {
      return;
    }

    values.push(`%${input.q}%`);
    where.push(`(name ilike $${values.length} or sku ilike $${values.length})`);
  }

  private setStatusWhere(
    input: ProductQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.status) {
      return;
    }

    values.push(input.status);
    where.push(`status = $${values.length}`);
  }

  private setCategoryWhere(
    input: ProductQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.categoryId) {
      return;
    }

    values.push(input.categoryId);
    where.push(`category_id = $${values.length}`);
  }

  private getSearchSql(where: string[], count: number): string {
    return `select ${this.getColumns()} from products where ${where.join(' and ')}
      order by updated_at desc limit $${count + 1} offset $${count + 2}`;
  }

  private getColumns(): string {
    return 'id,sku,slug,name,short_description,category_id,price,stock_quantity,origin,status,attributes';
  }

  private getCreateValues(input: CreateProductDto): unknown[] {
    return [
      input.sku,
      input.slug,
      input.name,
      input.shortDescription ?? null,
      input.categoryId ?? null,
      input.price,
      input.stockQuantity ?? 0,
      input.origin ?? null,
      input.status ?? 'draft',
      input.attributes ?? {},
    ];
  }

  private getUpdateValues(input: UpdateProductDto): unknown[] {
    return [
      input.sku,
      input.slug,
      input.name,
      input.shortDescription,
      input.categoryId,
      input.price,
      input.stockQuantity,
      input.origin,
      input.status,
      input.attributes,
    ];
  }

  private getUpdateSet(): string {
    return `sku = coalesce($1, sku), slug = coalesce($2, slug), name = coalesce($3, name),
      short_description = coalesce($4, short_description), category_id = coalesce($5, category_id),
      price = coalesce($6, price), stock_quantity = coalesce($7, stock_quantity),
      origin = coalesce($8, origin), status = coalesce($9, status),
      attributes = coalesce($10, attributes), updated_at = now()`;
  }

  private getUpsertDetailSql(): string {
    return `insert into product_details(product_id,description,usage_guide,warranty_policy,specification)
      values ($1,$2,$3,$4,$5)
      on conflict (product_id) where deleted_at is null do update set
      description = excluded.description, usage_guide = excluded.usage_guide,
      warranty_policy = excluded.warranty_policy, specification = excluded.specification, updated_at = now()`;
  }

  private getDetailValues(
    productId: string,
    detail: ProductDetailEntity,
  ): unknown[] {
    return [
      productId,
      detail.description,
      detail.usageGuide,
      detail.warrantyPolicy,
      detail.specification ?? {},
    ];
  }

  private toProduct(row: ProductRow): ProductEntity {
    return {
      id: row.id,
      sku: row.sku,
      slug: row.slug,
      name: row.name,
      shortDescription: row.short_description,
      categoryId: row.category_id,
      price: row.price,
      stockQuantity: row.stock_quantity,
      origin: row.origin,
      status: row.status,
      attributes: row.attributes ?? {},
    };
  }

  private toDetail(row: ProductDetailRow): ProductDetailEntity {
    return {
      description: row.description,
      usageGuide: row.usage_guide,
      warrantyPolicy: row.warranty_policy,
      specification: row.specification ?? {},
    };
  }

  private toImageMap(
    rows: ProductImageRow[],
  ): Map<string, ProductImageEntity[]> {
    const map = new Map<string, ProductImageEntity[]>();
    rows.forEach((row) =>
      map.set(row.product_id, [
        ...(map.get(row.product_id) ?? []),
        this.toImage(row),
      ]),
    );

    return map;
  }

  private toImage(row: ProductImageRow): ProductImageEntity {
    return {
      id: row.id,
      imageUrl: row.image_url,
      altText: row.alt_text,
      sortOrder: row.sort_order,
      isPrimary: row.is_primary,
    };
  }
}

interface QueryData {
  sql: string;
  values: unknown[];
}

interface ProductRow {
  id: string;
  sku: string;
  slug: string;
  name: string;
  short_description: string | null;
  category_id: string | null;
  price: string;
  stock_quantity: number;
  origin: string | null;
  status: string;
  attributes: Record<string, unknown>;
}

interface ProductDetailRow extends ProductDetailEntity {
  product_id: string;
  description: string | null;
  usage_guide: string | null;
  warranty_policy: string | null;
}

interface ProductImageRow {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
}
