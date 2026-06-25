import type { ProductQueryDto } from '../dto/product.dto';

export class GetProductsQuery {
  constructor(readonly input: ProductQueryDto) {}
}
