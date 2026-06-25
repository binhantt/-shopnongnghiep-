import { Injectable } from '@nestjs/common';
import type { ProductCreatedEvent } from '../product-created.event';
import { OutboxService } from '../../../cdc/outbox/outbox.service';
import { ProductNotificationSaga } from '../../../sagas/handlers/product-notification.saga';

@Injectable()
export class ProductCreatedHandler {
  constructor(
    private readonly outbox: OutboxService,
    private readonly productNotificationSaga: ProductNotificationSaga,
  ) {}

  async handle(event: ProductCreatedEvent): Promise<void> {
    await this.outbox.append({
      aggregateId: event.product.id,
      aggregateType: 'products',
      eventType: 'product.created',
      payload: event.product as unknown as Record<string, unknown>,
    });
    this.productNotificationSaga.handleProductCreated(event);
  }
}
