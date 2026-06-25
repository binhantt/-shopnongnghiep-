import type { CheckoutCartDto } from '../dto/cart.dto';

export class CheckoutCartCommand {
  constructor(
    readonly userId: string,
    readonly input: CheckoutCartDto,
  ) {}
}
