import { Inject, Injectable } from '@nestjs/common';
import { ProductImageAddedHandler } from '../../events/handlers/product-image-added.handler';
import { ProductImageAddedEvent } from '../../events/product-image-added.event';
import { PRODUCT_REPOSITORY } from '../../repositories/product-repository.port';
import type { ProductRepositoryPort } from '../../repositories/product-repository.port';
import { GetProductHandler } from '../../queries/handlers/get-product.handler';
import { GetProductQuery } from '../../queries/get-product.query';
import type { ProductEntity } from '../../entities/product.entity';
import type { AddProductImageCommand } from '../add-product-image.command';

@Injectable()
export class AddProductImageHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepositoryPort,
    private readonly getProduct: GetProductHandler,
    private readonly productImageAdded: ProductImageAddedHandler,
  ) {}

  async execute(command: AddProductImageCommand): Promise<ProductEntity> {
    await this.getProduct.execute(new GetProductQuery(command.productId, []));
    await this.repo.addProductImage(command.productId, command.imageUrl);
    await this.productImageAdded.handle(
      new ProductImageAddedEvent(command.productId, command.imageUrl),
    );

    return this.getProduct.execute(
      new GetProductQuery(command.productId, ['images']),
    );
  }
}
