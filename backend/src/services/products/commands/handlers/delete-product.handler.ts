import { Inject, Injectable } from '@nestjs/common';
import { ProductDeletedHandler } from '../../events/handlers/product-deleted.handler';
import { ProductDeletedEvent } from '../../events/product-deleted.event';
import { PRODUCT_REPOSITORY } from '../../repositories/product-repository.port';
import type { ProductRepositoryPort } from '../../repositories/product-repository.port';
import type { DeleteProductCommand } from '../delete-product.command';

@Injectable()
export class DeleteProductHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepositoryPort,
    private readonly productDeleted: ProductDeletedHandler,
  ) {}

  async execute(command: DeleteProductCommand): Promise<void> {
    await this.repo.setDeletedProduct(command.id);
    await this.productDeleted.handle(new ProductDeletedEvent(command.id));
  }
}
