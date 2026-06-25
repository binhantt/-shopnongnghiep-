import type { OrderEntity } from '../entities/order.entity';

export class OrderCreatedEvent {
  constructor(readonly order: OrderEntity) {}
}
