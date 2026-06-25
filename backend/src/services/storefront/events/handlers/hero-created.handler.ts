import { Injectable } from '@nestjs/common';
import { AdminOperationNotificationSaga } from '../../../sagas/handlers/admin-operation-notification.saga';
import type { HeroCreatedEvent } from '../hero-created.event';

@Injectable()
export class HeroCreatedHandler {
  constructor(
    private readonly adminOperationNotificationSaga: AdminOperationNotificationSaga,
  ) {}

  handle(event: HeroCreatedEvent): void {
    this.adminOperationNotificationSaga.handleHeroUpdated(event);
  }
}
