import type { AddCartItemDto } from '../dto/cart.dto';

export class AddCartItemCommand {
  constructor(
    readonly userId: string,
    readonly input: AddCartItemDto,
  ) {}
}
