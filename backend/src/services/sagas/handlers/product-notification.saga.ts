import { Injectable } from '@nestjs/common';
import type { ProductEntity } from '../../products/entities/product.entity';
import type { ProductCreatedEvent } from '../../products/events/product-created.event';
import type { ProductDeletedEvent } from '../../products/events/product-deleted.event';
import type { ProductUpdatedEvent } from '../../products/events/product-updated.event';
import { NotificationStreamService } from '../../notifications/services/notification-stream.service';

@Injectable()
export class ProductNotificationSaga {
  constructor(private readonly notifications: NotificationStreamService) {}

  handleProductCreated(event: ProductCreatedEvent): void {
    const product = event.product;

    this.publishProductNotification(product, {
      message: `Sản phẩm ${product.name} vừa được tạo.`,
      title: 'Sản phẩm mới',
      type: 'admin.product.created',
    });
    this.publishOutOfStockNotification(product);
  }

  handleProductUpdated(event: ProductUpdatedEvent): void {
    const product = event.product;

    this.publishProductNotification(product, {
      message: `Sản phẩm ${product.name} vừa được cập nhật.`,
      title: 'Cập nhật sản phẩm',
      type: 'admin.product.updated',
    });
    this.publishOutOfStockNotification(product);
  }

  handleProductDeleted(event: ProductDeletedEvent): void {
    void this.notifications.publish({
      data: { productId: event.id },
      message: `Sản phẩm ${event.id} vừa được xóa.`,
      title: 'Xóa sản phẩm',
      type: 'admin.product.deleted',
      userId: null,
    });
  }

  private publishProductNotification(
    product: ProductEntity,
    input: { message: string; title: string; type: string },
  ): void {
    void this.notifications.publish({
      data: this.getProductData(product),
      message: input.message,
      title: input.title,
      type: input.type,
      userId: null,
    });
  }

  private getProductData(product: ProductEntity): Record<string, unknown> {
    return {
      price: product.price,
      productId: product.id,
      sku: product.sku,
      slug: product.slug,
      status: product.status,
      stockQuantity: product.stockQuantity,
    };
  }

  private publishOutOfStockNotification(product: ProductEntity): void {
    if (product.stockQuantity > 0) {
      return;
    }

    void this.notifications.publish({
      data: this.getProductData(product),
      message: `Sản phẩm ${product.name} đã hết hàng.`,
      title: 'Sản phẩm hết hàng',
      type: 'admin.product.out_of_stock',
      userId: null,
    });
  }
}
