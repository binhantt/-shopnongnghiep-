import { Injectable } from '@nestjs/common';
import type { UserUpdatedEvent } from '../user-updated.event';

@Injectable()
export class UserUpdatedHandler {
  handle(event: UserUpdatedEvent): void {
    void event;
  }
}
