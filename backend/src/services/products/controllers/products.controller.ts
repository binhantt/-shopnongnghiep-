import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import { Abac } from '../../identity/guards/abac.decorator';
import { AbacGuard } from '../../identity/guards/abac.guard';
import type {
  CreateProductDto,
  ProductQueryDto,
  UpdateProductDto,
} from '../dto/product.dto';
import {
  CreateProductPipe,
  UpdateProductPipe,
} from '../pipes/product-body.pipe';
import { ProductQueryPipe } from '../pipes/product-query.pipe';
import { AddProductImageCommand } from '../commands/add-product-image.command';
import { AddProductImageHandler } from '../commands/handlers/add-product-image.handler';
import { CreateProductHandler } from '../commands/handlers/create-product.handler';
import { DeleteProductHandler } from '../commands/handlers/delete-product.handler';
import { DeleteProductImageHandler } from '../commands/handlers/delete-product-image.handler';
import { UpdateProductHandler } from '../commands/handlers/update-product.handler';
import { CreateProductCommand } from '../commands/create-product.command';
import { DeleteProductCommand } from '../commands/delete-product.command';
import { DeleteProductImageCommand } from '../commands/delete-product-image.command';
import { UpdateProductCommand } from '../commands/update-product.command';
import type { ProductEntity } from '../entities/product.entity';
import { GetProductHandler } from '../queries/handlers/get-product.handler';
import { GetProductsHandler } from '../queries/handlers/get-products.handler';
import { GetProductQuery } from '../queries/get-product.query';
import { GetProductsQuery } from '../queries/get-products.query';
import { ProductImageUploadService } from '../services/product-image-upload.service';
import type { UploadedProductFile } from '../types/uploaded-product-file';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly addProductImage: AddProductImageHandler,
    private readonly createProductHandler: CreateProductHandler,
    private readonly deleteProductHandler: DeleteProductHandler,
    private readonly deleteProductImage: DeleteProductImageHandler,
    private readonly getProductHandler: GetProductHandler,
    private readonly getProductsHandler: GetProductsHandler,
    private readonly updateProductHandler: UpdateProductHandler,
    private readonly upload: ProductImageUploadService,
    @Inject(PG_POOL) private readonly db: Pool,
  ) {}

  @Get()
  searchProducts(
    @Query(ProductQueryPipe) query: ProductQueryDto,
  ): Promise<ProductEntity[]> {
    return this.getProductsHandler.execute(new GetProductsQuery(query));
  }

  @Get(':id')
  getProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Query(ProductQueryPipe) query: ProductQueryDto,
  ): Promise<ProductEntity> {
    return this.getProductHandler.execute(
      new GetProductQuery(id, query.include ?? []),
    );
  }

  @Post()
  @UseGuards(AbacGuard)
  @Abac('create', 'products')
  createProduct(
    @Body(CreateProductPipe) body: CreateProductDto,
  ): Promise<ProductEntity> {
    return this.createProductHandler.execute(new CreateProductCommand(body));
  }

  @Patch(':id')
  @UseGuards(AbacGuard)
  @Abac('update', 'products')
  updateProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(UpdateProductPipe) body: UpdateProductDto,
  ): Promise<ProductEntity> {
    return this.updateProductHandler.execute(
      new UpdateProductCommand(id, body),
    );
  }

  @Post(':id/images')
  @UseGuards(AbacGuard)
  @Abac('update', 'products')
  @UseInterceptors(FileInterceptor('image', { dest: 'uploads/products' }))
  uploadImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: UploadedProductFile,
  ): Promise<ProductEntity> {
    return this.addProductImage.execute(
      new AddProductImageCommand(id, this.upload.getImageUrl(file)),
    );
  }

  @Delete(':id/images/:imageId')
  @UseGuards(AbacGuard)
  @Abac('update', 'products')
  async setDeletedProductImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
  ): Promise<{ ok: true }> {
    await this.deleteProductImage.execute(
      new DeleteProductImageCommand(id, imageId),
    );

    return { ok: true };
  }

  @Delete(':id')
  @UseGuards(AbacGuard)
  @Abac('delete', 'products')
  async setDeletedProduct(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ ok: true }> {
    await this.deleteProductHandler.execute(new DeleteProductCommand(id));

    return { ok: true };
  }

  @Get('best-selling')
  async getBestSelling(
    @Query('limit') limit?: string,
    @Query('include') include?: string,
  ): Promise<ProductEntity[]> {
    const take = Math.min(Math.max(Number(limit) || 8, 1), 50);
    const sql = `select p.id, p.sku, p.slug, p.name, p.short_description,
      p.category_id, p.price, p.stock_quantity, p.origin, p.status, p.attributes
      from mv_revenue_by_product mv
      join products p on p.id = mv.product_id and p.deleted_at is null
      where p.status = 'active'
      order by mv.total_revenue desc
      limit $1`;

    try {
      const { rows } = await this.db.query<ProductRow>(sql, [take]);
      const products = rows.map((r) => ({
        id: r.id,
        sku: r.sku,
        slug: r.slug,
        name: r.name,
        shortDescription: r.short_description,
        categoryId: r.category_id,
        price: r.price,
        stockQuantity: r.stock_quantity,
        origin: r.origin,
        status: r.status,
        attributes: r.attributes ?? {},
      }));
      return this.includeProductImages(products, include);
    } catch {
      // MV chưa tồn tại → fallback về sản phẩm mới nhất
      const fallback = `select p.id, p.sku, p.slug, p.name, p.short_description,
        p.category_id, p.price, p.stock_quantity, p.origin, p.status, p.attributes
        from products p
        where p.status = 'active' and p.deleted_at is null
        order by p.updated_at desc
        limit $1`;
      const { rows } = await this.db.query<ProductRow>(fallback, [take]);
      const products = rows.map((r) => ({
        id: r.id,
        sku: r.sku,
        slug: r.slug,
        name: r.name,
        shortDescription: r.short_description,
        categoryId: r.category_id,
        price: r.price,
        stockQuantity: r.stock_quantity,
        origin: r.origin,
        status: r.status,
        attributes: r.attributes ?? {},
      }));
      return this.includeProductImages(products, include);
    }
  }

  private async includeProductImages(
    products: ProductEntity[],
    include?: string,
  ): Promise<ProductEntity[]> {
    if (!include?.includes('images') || products.length === 0) {
      return products;
    }

    const ids = products.map((p) => p.id);
    const sql = `select id, product_id, image_url, alt_text, sort_order, is_primary
      from product_images
      where product_id = any($1) and deleted_at is null
      order by sort_order asc`;

    const { rows } = await this.db.query<{
      id: string;
      product_id: string;
      image_url: string;
      alt_text: string | null;
      sort_order: number;
      is_primary: boolean;
    }>(sql, [ids]);

    const map = new Map<string, typeof rows>();
    rows.forEach((row) => {
      const list = map.get(row.product_id) ?? [];
      list.push(row);
      map.set(row.product_id, list);
    });

    products.forEach((product) => {
      const images = map.get(product.id) ?? [];
      product.images = images.map((img) => ({
        id: img.id,
        imageUrl: img.image_url,
        altText: img.alt_text,
        sortOrder: img.sort_order,
        isPrimary: img.is_primary,
      }));
    });

    return products;
  }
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
