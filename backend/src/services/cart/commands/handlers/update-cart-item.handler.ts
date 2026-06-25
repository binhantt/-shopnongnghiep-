import { Inject, Injectable } from '@nestjs/common';
import type { CartEntity } from '../../entities/cart.entity';
import { CartUpdatedEvent } from '../../events/cart-updated.event';
import { CartUpdatedHandler } from '../../events/handlers/cart-updated.handler';
import { CART_REPOSITORY } from '../../repositories/cart-repository.port';
import type { CartRepositoryPort } from '../../repositories/cart-repository.port';
import type { UpdateCartItemCommand } from '../update-cart-item.command';

@Injectable()
export class UpdateCartItemHandler {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly repo: CartRepositoryPort,
    private readonly cartUpdated: CartUpdatedHandler,
  ) {}

  async execute(command: UpdateCartItemCommand): Promise<CartEntity> {
    const cart = await this.repo.updateItem(
      command.userId,
      command.itemId,
      command.input,
    );

    this.cartUpdated.handle(new CartUpdatedEvent(cart));

    return cart;
  }
}
