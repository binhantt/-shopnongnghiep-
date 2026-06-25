import type { OrderQueryDto } from '../dto/order.dto';

export class GetOrdersQuery {
  constructor(readonly input: OrderQueryDto) {}
}
