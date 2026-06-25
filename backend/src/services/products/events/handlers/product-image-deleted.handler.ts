import { Injectable } from '@nestjs/common';
import { OutboxService } from '../../../cdc/outbox/outbox.service';
import type { ProductImageDeletedEvent } from '../product-image-deleted.event';

@Injectable()
export class ProductImageDeletedHandler {
  constructor(private readonly outbox: OutboxService) {}

  async handle(event: ProductImageDeletedEvent): Promise<void> {
    await this.outbox.append({
      aggregateId: event.productId,
      aggregateType: 'products',
      eventType: 'product.image_deleted',
      payload: {
        imageId: event.imageId,
        productId: event.productId,
      },
    });
  }
}
