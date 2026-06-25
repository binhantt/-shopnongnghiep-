import type { UpdateCartItemDto } from '../dto/cart.dto';

export class UpdateCartItemCommand {
  constructor(
    readonly userId: string,
    readonly itemId: string,
    readonly input: UpdateCartItemDto,
  ) {}
}
