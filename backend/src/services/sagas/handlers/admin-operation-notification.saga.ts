import { Injectable } from '@nestjs/common';
import type { CategoryEntity } from '../../categories/entities/category.entity';
import type { CategoryCreatedEvent } from '../../categories/events/category-created.event';
import type { CategoryDeletedEvent } from '../../categories/events/category-deleted.event';
import type { CategoryUpdatedEvent } from '../../categories/events/category-updated.event';
import type { OrderNoteCreatedEvent } from '../../orders/events/order-note-created.event';
import type { HeroCreatedEvent } from '../../storefront/events/hero-created.event';
import type { NotificationEvent } from '../../notifications/entities/notification.entity';
import { NotificationStreamService } from '../../notifications/services/notification-stream.service';

@Injectable()
export class AdminOperationNotificationSaga {
  constructor(private readonly notifications: NotificationStreamService) {}

  handleCategoryCreated(event: CategoryCreatedEvent): void {
    this.publishCategoryNotification(event.category, {
      message: `Admin vừa thêm danh mục ${event.category.name}.`,
      title: 'Thêm danh mục',
      type: 'admin.category.created',
    });
  }

  handleCategoryUpdated(event: CategoryUpdatedEvent): void {
    this.publishCategoryNotification(event.category, {
      message: `Admin vừa cập nhật danh mục ${event.category.name}.`,
      title: 'Cập nhật danh mục',
      type: 'admin.category.updated',
    });
  }

  handleCategoryDeleted(event: CategoryDeletedEvent): Promise<NotificationEvent> {
    return this.notifications.publish({
      data: { categoryId: event.id },
      message: `Admin vừa xóa danh mục ${event.id}.`,
      title: 'Xóa danh mục',
      type: 'admin.category.deleted',
      userId: null,
    });
  }

  handleHeroUpdated(event: HeroCreatedEvent): void {
    void this.notifications.publish({
      data: {
        actionCount: event.hero.actions.length,
        hasImage: Boolean(event.hero.imageUrl),
        title: event.hero.title,
      },
      message: `Admin vừa cập nhật hero: ${event.hero.title}.`,
      title: 'Cập nhật hero',
      type: 'admin.hero.updated',
      userId: null,
    });
  }

  handleOrderNoteCreated(event: OrderNoteCreatedEvent): void {
    void this.notifications.publish({
      data: {
        orderId: event.orderId,
        type: event.type,
      },
      message: `Admin vừa thao tác ${this.getOrderNoteLabel(event.type)} cho đơn ${event.orderId}.`,
      title: 'Thao tác đơn hàng',
      type: `admin.order.${event.type}`,
      userId: null,
    });
  }

  private publishCategoryNotification(
    category: CategoryEntity,
    input: { message: string; title: string; type: string },
  ): void {
    void this.notifications.publish({
      data: {
        categoryId: category.id,
        isActive: category.isActive,
        name: category.name,
        slug: category.slug,
        sortOrder: category.sortOrder,
      },
      message: input.message,
      title: input.title,
      type: input.type,
      userId: null,
    });
  }

  private getOrderNoteLabel(type: string): string {
    const labels: Record<string, string> = {
      cancel_reason: 'hủy đơn',
      delivery_tracking: 'cập nhật vận chuyển',
      return_reason: 'trả hàng',
      warehouse_export: 'xuất kho',
    };

    return labels[type] ?? type;
  }
}
