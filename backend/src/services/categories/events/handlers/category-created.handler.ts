import { Injectable, Logger } from '@nestjs/common';
import { AdminOperationNotificationSaga } from '../../../sagas/handlers/admin-operation-notification.saga';
import type { CategoryCreatedEvent } from '../category-created.event';

@Injectable()
export class CategoryCreatedHandler {
  private readonly logger = new Logger(CategoryCreatedHandler.name);

  constructor(
    private readonly adminOperationNotificationSaga: AdminOperationNotificationSaga,
  ) {}

  handle(event: CategoryCreatedEvent): void {
    try {
      this.adminOperationNotificationSaga.handleCategoryCreated(event);
      this.logger.log(`Category ${event.category.id} created — notification dispatched`);
    } catch (error) {
      this.logger.error(
        `[CategoryCreated] Failed to handle event for category ${event.category.id}: ${error instanceof Error ? error.message : error}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}
