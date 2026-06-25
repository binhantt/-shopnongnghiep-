import type { AddCartItemDto, UpdateCartItemDto } from '../dto/cart.dto';
import type { CartEntity, CartItemEntity } from '../entities/cart.entity';

export const CART_REPOSITORY = Symbol('CART_REPOSITORY');

export interface CartRepositoryPort {
  getCart(userId: string): Promise<CartEntity>;
  getCartItems(userId: string): Promise<CartItemEntity[]>;
  addItem(userId: string, input: AddCartItemDto): Promise<CartEntity>;
  updateItem(
    userId: string,
    itemId: string,
    input: UpdateCartItemDto,
  ): Promise<CartEntity>;
  deleteItem(userId: string, itemId: string): Promise<void>;
  clearCart(userId: string): Promise<void>;
}
