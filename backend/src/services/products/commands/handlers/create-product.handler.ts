import { Inject, Injectable } from '@nestjs/common';
import { ProductCreatedEvent } from '../../events/product-created.event';
import { ProductCreatedHandler } from '../../events/handlers/product-created.handler';
import { PRODUCT_REPOSITORY } from '../../repositories/product-repository.port';
import type { ProductRepositoryPort } from '../../repositories/product-repository.port';
import type { ProductEntity } from '../../entities/product.entity';
import type { CreateProductCommand } from '../create-product.command';

@Injectable()
export class CreateProductHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepositoryPort,
    private readonly productCreated: ProductCreatedHandler,
  ) {}

  async execute(command: CreateProductCommand): Promise<ProductEntity> {
    const product = await this.repo.createProduct(command.input);

    await this.productCreated.handle(new ProductCreatedEvent(product));

    return product;
  }
}
