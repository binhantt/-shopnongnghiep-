import { Injectable } from '@nestjs/common';
import type { ProductUpdatedEvent } from '../product-updated.event';
import { OutboxService } from '../../../cdc/outbox/outbox.service';
import { ProductNotificationSaga } from '../../../sagas/handlers/product-notification.saga';

@Injectable()
export class ProductUpdatedHandler {
  constructor(
    private readonly outbox: OutboxService,
    private readonly productNotificationSaga: ProductNotificationSaga,
  ) {}

  async handle(event: ProductUpdatedEvent): Promise<void> {
    await this.outbox.append({
      aggregateId: event.product.id,
      aggregateType: 'products',
      eventType: 'product.updated',
      payload: event.product as unknown as Record<string, unknown>,
    });
    this.productNotificationSaga.handleProductUpdated(event);
  }
}
