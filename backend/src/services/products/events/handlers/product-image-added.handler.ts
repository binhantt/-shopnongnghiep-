import { Injectable } from '@nestjs/common';
import { OutboxService } from '../../../cdc/outbox/outbox.service';
import type { ProductImageAddedEvent } from '../product-image-added.event';

@Injectable()
export class ProductImageAddedHandler {
  constructor(private readonly outbox: OutboxService) {}

  async handle(event: ProductImageAddedEvent): Promise<void> {
    await this.outbox.append({
      aggregateId: event.productId,
      aggregateType: 'products',
      eventType: 'product.image_added',
      payload: {
        imageUrl: event.imageUrl,
        productId: event.productId,
      },
    });
  }
}
