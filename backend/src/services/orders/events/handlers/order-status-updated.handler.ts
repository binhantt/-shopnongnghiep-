import { Injectable } from '@nestjs/common';
import { OrderNotificationSaga } from '../../../sagas/handlers/order-notification.saga';
import type { OrderStatusUpdatedEvent } from '../order-status-updated.event';

@Injectable()
export class OrderStatusUpdatedHandler {
  constructor(private readonly orderNotificationSaga: OrderNotificationSaga) {}

  handle(event: OrderStatusUpdatedEvent): void {
    this.orderNotificationSaga.handleOrderStatusUpdated(event);
  }
}
