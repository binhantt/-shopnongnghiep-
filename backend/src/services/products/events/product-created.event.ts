import type { ProductEntity } from '../entities/product.entity';

export class ProductCreatedEvent {
  constructor(readonly product: ProductEntity) {}
}
