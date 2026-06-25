import { Inject, Injectable } from '@nestjs/common';
import { PRODUCT_REPOSITORY } from '../../repositories/product-repository.port';
import type { ProductRepositoryPort } from '../../repositories/product-repository.port';
import type { ProductEntity } from '../../entities/product.entity';
import type { GetProductsQuery } from '../get-products.query';

@Injectable()
export class GetProductsHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepositoryPort,
  ) {}

  execute(query: GetProductsQuery): Promise<ProductEntity[]> {
    return this.repo.searchProducts(query.input);
  }
}
