import { Inject, Injectable } from '@nestjs/common';
import { CartUpdatedEvent } from '../../events/cart-updated.event';
import { CartUpdatedHandler } from '../../events/handlers/cart-updated.handler';
import { CART_REPOSITORY } from '../../repositories/cart-repository.port';
import type { CartRepositoryPort } from '../../repositories/cart-repository.port';
import type { DeleteCartItemCommand } from '../delete-cart-item.command';

@Injectable()
export class DeleteCartItemHandler {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly repo: CartRepositoryPort,
    private readonly cartUpdated: CartUpdatedHandler,
  ) {}

  async execute(command: DeleteCartItemCommand): Promise<void> {
    await this.repo.deleteItem(command.userId, command.itemId);
    this.cartUpdated.handle(
      new CartUpdatedEvent(await this.repo.getCart(command.userId)),
    );
  }
}
