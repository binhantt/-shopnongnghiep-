import type { ProductEntity } from '../entities/product.entity';

export class ProductUpdatedEvent {
  constructor(readonly product: ProductEntity) {}
}
