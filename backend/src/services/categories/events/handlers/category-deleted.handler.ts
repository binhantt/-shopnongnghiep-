import { Injectable, Logger } from '@nestjs/common';
import { AdminOperationNotificationSaga } from '../../../sagas/handlers/admin-operation-notification.saga';
import type { CategoryDeletedEvent } from '../category-deleted.event';

@Injectable()
export class CategoryDeletedHandler {
  private readonly logger = new Logger(CategoryDeletedHandler.name);

  constructor(
    private readonly adminOperationNotificationSaga: AdminOperationNotificationSaga,
  ) {}

  async handle(event: CategoryDeletedEvent): Promise<void> {
    try {
      await this.adminOperationNotificationSaga.handleCategoryDeleted(event);
      this.logger.log(`Category ${event.id} deleted — notification dispatched`);
    } catch (error) {
      this.logger.error(
        `[CategoryDeleted] Failed to handle event for category ${event.id}: ${error instanceof Error ? error.message : error}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}
