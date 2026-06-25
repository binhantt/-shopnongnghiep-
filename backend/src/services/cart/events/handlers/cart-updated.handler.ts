import { Injectable } from '@nestjs/common';
import type { CartUpdatedEvent } from '../cart-updated.event';

@Injectable()
export class CartUpdatedHandler {
  handle(event: CartUpdatedEvent): void {
    void event;
  }
}
