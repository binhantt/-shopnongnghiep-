import { Injectable } from '@nestjs/common';
import { OrderNotificationSaga } from '../../../sagas/handlers/order-notification.saga';
import type { OrderCreatedEvent } from '../order-created.event';

@Injectable()
export class OrderCreatedHandler {
  constructor(private readonly orderNotificationSaga: OrderNotificationSaga) {}

  handle(event: OrderCreatedEvent): void {
    this.orderNotificationSaga.handleOrderCreated(event);
  }
}
