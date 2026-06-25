import type {
  CreateProductDto,
  ProductQueryDto,
  UpdateProductDto,
} from '../dto/product.dto';
import type { ProductEntity } from '../entities/product.entity';

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');

export interface ProductRepositoryPort {
  searchProducts(input: ProductQueryDto): Promise<ProductEntity[]>;
  getProductById(id: string, include: string[]): Promise<ProductEntity | null>;
  createProduct(input: CreateProductDto): Promise<ProductEntity>;
  updateProduct(id: string, input: UpdateProductDto): Promise<ProductEntity>;
  addProductImage(productId: string, imageUrl: string): Promise<void>;
  setDeletedProductImage(productId: string, imageId: string): Promise<void>;
  setDeletedProduct(id: string): Promise<void>;
}
