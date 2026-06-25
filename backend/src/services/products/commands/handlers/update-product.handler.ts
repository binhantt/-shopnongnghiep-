import { Inject, Injectable } from '@nestjs/common';
import { ProductUpdatedHandler } from '../../events/handlers/product-updated.handler';
import { ProductUpdatedEvent } from '../../events/product-updated.event';
import { PRODUCT_REPOSITORY } from '../../repositories/product-repository.port';
import type { ProductRepositoryPort } from '../../repositories/product-repository.port';
import type { ProductEntity } from '../../entities/product.entity';
import type { UpdateProductCommand } from '../update-product.command';

@Injectable()
export class UpdateProductHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepositoryPort,
    private readonly productUpdated: ProductUpdatedHandler,
  ) {}

  async execute(command: UpdateProductCommand): Promise<ProductEntity> {
    const product = await this.repo.updateProduct(command.id, command.input);

    await this.productUpdated.handle(new ProductUpdatedEvent(product));

    return product;
  }
}
