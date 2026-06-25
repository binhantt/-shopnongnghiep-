import { Injectable } from '@nestjs/common';
import type { ProductDeletedEvent } from '../product-deleted.event';
import { OutboxService } from '../../../cdc/outbox/outbox.service';
import { ProductNotificationSaga } from '../../../sagas/handlers/product-notification.saga';

@Injectable()
export class ProductDeletedHandler {
  constructor(
    private readonly outbox: OutboxService,
    private readonly productNotificationSaga: ProductNotificationSaga,
  ) {}

  async handle(event: ProductDeletedEvent): Promise<void> {
    await this.outbox.append({
      aggregateId: event.id,
      aggregateType: 'products',
      eventType: 'product.deleted',
      payload: { id: event.id },
    });
    this.productNotificationSaga.handleProductDeleted(event);
  }
}
