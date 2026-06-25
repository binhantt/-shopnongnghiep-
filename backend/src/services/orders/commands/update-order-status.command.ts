import type { UpdateOrderStatusDto } from '../dto/order.dto';

export class UpdateOrderStatusCommand {
  constructor(
    readonly id: string,
    readonly input: UpdateOrderStatusDto,
  ) {}
}
