import { Inject, Injectable } from '@nestjs/common';
import { ProductImageDeletedHandler } from '../../events/handlers/product-image-deleted.handler';
import { ProductImageDeletedEvent } from '../../events/product-image-deleted.event';
import { PRODUCT_REPOSITORY } from '../../repositories/product-repository.port';
import type { ProductRepositoryPort } from '../../repositories/product-repository.port';
import { GetProductHandler } from '../../queries/handlers/get-product.handler';
import { GetProductQuery } from '../../queries/get-product.query';
import type { DeleteProductImageCommand } from '../delete-product-image.command';

@Injectable()
export class DeleteProductImageHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepositoryPort,
    private readonly getProduct: GetProductHandler,
    private readonly productImageDeleted: ProductImageDeletedHandler,
  ) {}

  async execute(command: DeleteProductImageCommand): Promise<void> {
    await this.getProduct.execute(new GetProductQuery(command.productId, []));
    await this.repo.setDeletedProductImage(command.productId, command.imageId);
    await this.productImageDeleted.handle(
      new ProductImageDeletedEvent(command.productId, command.imageId),
    );
  }
}
