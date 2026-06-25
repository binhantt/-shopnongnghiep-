import type {
  ProductDetailEntity,
  ProductImageEntity,
} from '../entities/product.entity';

export interface ProductQueryDto {
  q?: string;
  categoryId?: string;
  status?: string;
  include?: string[];
  limit?: number;
  offset?: number;
}

export interface CreateProductDto {
  sku: string;
  slug: string;
  name: string;
  shortDescription?: string;
  categoryId?: string | null;
  price: number;
  stockQuantity?: number;
  origin?: string;
  status?: string;
  attributes?: Record<string, unknown>;
  detail?: ProductDetailEntity;
  images?: ProductImageInput[];
}

export type UpdateProductDto = Partial<CreateProductDto>;

export type ProductImageInput = Omit<ProductImageEntity, 'id'>;
