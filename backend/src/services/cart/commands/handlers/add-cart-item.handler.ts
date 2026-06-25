import { Inject, Injectable } from '@nestjs/common';
import type { CartEntity } from '../../entities/cart.entity';
import { CartUpdatedEvent } from '../../events/cart-updated.event';
import { CartUpdatedHandler } from '../../events/handlers/cart-updated.handler';
import { CART_REPOSITORY } from '../../repositories/cart-repository.port';
import type { CartRepositoryPort } from '../../repositories/cart-repository.port';
import type { AddCartItemCommand } from '../add-cart-item.command';

@Injectable()
export class AddCartItemHandler {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly repo: CartRepositoryPort,
    private readonly cartUpdated: CartUpdatedHandler,
  ) {}

  async execute(command: AddCartItemCommand): Promise<CartEntity> {
    const cart = await this.repo.addItem(command.userId, command.input);

    this.cartUpdated.handle(new CartUpdatedEvent(cart));

    return cart;
  }
}
