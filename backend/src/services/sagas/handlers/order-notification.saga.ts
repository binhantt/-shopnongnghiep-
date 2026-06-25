import { Injectable } from '@nestjs/common';
import type { OrderEntity } from '../../orders/entities/order.entity';
import type { OrderCreatedEvent } from '../../orders/events/order-created.event';
import type { OrderStatusUpdatedEvent } from '../../orders/events/order-status-updated.event';
import { NotificationStreamService } from '../../notifications/services/notification-stream.service';

@Injectable()
export class OrderNotificationSaga {
  constructor(private readonly notifications: NotificationStreamService) {}

  handleOrderCreated(event: OrderCreatedEvent): void {
    const order = event.order;

    this.publishOrderNotification(order, {
      message: `Đơn hàng ${order.orderCode} đã được tạo thành công.`,
      title: 'Đơn hàng mới',
      type: 'order.created',
    });
  }

  handleOrderStatusUpdated(event: OrderStatusUpdatedEvent): void {
    const order = event.order;

    this.publishOrderNotification(order, {
      message: `Đơn hàng ${order.orderCode} đã chuyển sang trạng thái ${order.status}.`,
      title: 'Cập nhật đơn hàng',
      type: 'order.status_updated',
    });
  }

  private publishOrderNotification(
    order: OrderEntity,
    input: { message: string; title: string; type: string },
  ): void {
    if (!order.userId) {
      return;
    }

    void this.notifications.publish({
      data: this.getOrderData(order),
      message: input.message,
      title: input.title,
      type: input.type,
      userId: order.userId,
    });
  }

  private getOrderData(order: OrderEntity): Record<string, unknown> {
    return {
      orderCode: order.orderCode,
      orderId: order.id,
      paymentMethod: order.paymentMethod,
      status: order.status,
      totalAmount: order.totalAmount,
    };
  }
}
