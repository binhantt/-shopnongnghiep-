import type { OrderEntity } from '../entities/order.entity';

export class OrderStatusUpdatedEvent {
  constructor(readonly order: OrderEntity) {}
}
