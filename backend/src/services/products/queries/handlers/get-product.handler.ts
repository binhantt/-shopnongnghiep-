import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PRODUCT_REPOSITORY } from '../../repositories/product-repository.port';
import type { ProductRepositoryPort } from '../../repositories/product-repository.port';
import type { ProductEntity } from '../../entities/product.entity';
import type { GetProductQuery } from '../get-product.query';

@Injectable()
export class GetProductHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepositoryPort,
  ) {}

  async execute(query: GetProductQuery): Promise<ProductEntity> {
    const product = await this.repo.getProductById(query.id, query.include);

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    return product;
  }
}
