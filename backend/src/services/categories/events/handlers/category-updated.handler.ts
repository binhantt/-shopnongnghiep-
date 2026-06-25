import { Injectable, Logger } from '@nestjs/common';
import { AdminOperationNotificationSaga } from '../../../sagas/handlers/admin-operation-notification.saga';
import type { CategoryUpdatedEvent } from '../category-updated.event';

@Injectable()
export class CategoryUpdatedHandler {
  private readonly logger = new Logger(CategoryUpdatedHandler.name);

  constructor(
    private readonly adminOperationNotificationSaga: AdminOperationNotificationSaga,
  ) {}

  handle(event: CategoryUpdatedEvent): void {
    try {
      this.adminOperationNotificationSaga.handleCategoryUpdated(event);
      this.logger.log(`Category ${event.category.id} updated — notification dispatched`);
    } catch (error) {
      this.logger.error(
        `[CategoryUpdated] Failed to handle event for category ${event.category.id}: ${error instanceof Error ? error.message : error}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}
