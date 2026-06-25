import { Injectable } from '@nestjs/common';
import type { PasswordChangedEvent } from '../password-changed.event';

@Injectable()
export class PasswordChangedHandler {
  handle(event: PasswordChangedEvent): void {
    void event;
  }
}
