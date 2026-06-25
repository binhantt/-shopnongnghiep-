import type { UpdateMyOrderDto } from '../dto/order.dto';

export class UpdateMyOrderCommand {
  constructor(
    readonly id: string,
    readonly input: UpdateMyOrderDto,
  ) {}
}
