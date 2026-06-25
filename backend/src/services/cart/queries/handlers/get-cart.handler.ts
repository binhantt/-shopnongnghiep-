import { Inject, Injectable } from '@nestjs/common';
import { CART_REPOSITORY } from '../../repositories/cart-repository.port';
import type { CartRepositoryPort } from '../../repositories/cart-repository.port';
import type { CartEntity } from '../../entities/cart.entity';
import type { GetCartQuery } from '../get-cart.query';

@Injectable()
export class GetCartHandler {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly repo: CartRepositoryPort,
  ) {}

  execute(query: GetCartQuery): Promise<CartEntity> {
    return this.repo.getCart(query.userId);
  }
}
