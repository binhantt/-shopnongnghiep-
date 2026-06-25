import type { CartEntity } from '../entities/cart.entity';

export class CartUpdatedEvent {
  constructor(readonly cart: CartEntity) {}
}
