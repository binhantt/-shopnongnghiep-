import { Injectable } from '@nestjs/common';
import { AdminOperationNotificationSaga } from '../../../sagas/handlers/admin-operation-notification.saga';
import type { OrderNoteCreatedEvent } from '../order-note-created.event';

@Injectable()
export class OrderNoteCreatedHandler {
  constructor(
    private readonly adminOperationNotificationSaga: AdminOperationNotificationSaga,
  ) {}

  handle(event: OrderNoteCreatedEvent): void {
    this.adminOperationNotificationSaga.handleOrderNoteCreated(event);
  }
}
