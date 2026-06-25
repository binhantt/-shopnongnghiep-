import type { UpdateProductDto } from '../dto/product.dto';

export class UpdateProductCommand {
  constructor(
    readonly id: string,
    readonly input: UpdateProductDto,
  ) {}
}
