import { Injectable } from '@nestjs/common';
import type { CartCheckedOutEvent } from '../cart-checked-out.event';

@Injectable()
export class CartCheckedOutHandler {
  handle(event: CartCheckedOutEvent): void {
    void event;
  }
}
