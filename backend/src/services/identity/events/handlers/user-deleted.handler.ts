import { Injectable } from '@nestjs/common';
import type { UserDeletedEvent } from '../user-deleted.event';

@Injectable()
export class UserDeletedHandler {
  handle(event: UserDeletedEvent): void {
    void event;
  }
}
