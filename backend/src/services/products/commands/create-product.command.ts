import type { CreateProductDto } from '../dto/product.dto';

export class CreateProductCommand {
  constructor(readonly input: CreateProductDto) {}
}
