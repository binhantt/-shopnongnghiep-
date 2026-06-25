import type { OrderEntity } from '../../orders/entities/order.entity';

export class CartCheckedOutEvent {
  constructor(readonly order: OrderEntity) {}
}
