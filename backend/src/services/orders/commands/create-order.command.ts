import type { CreateOrderDto } from '../dto/order.dto';

export class CreateOrderCommand {
  constructor(readonly input: CreateOrderDto) {}
}
