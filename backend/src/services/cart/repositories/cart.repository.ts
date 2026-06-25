import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type { AddCartItemDto, UpdateCartItemDto } from '../dto/cart.dto';
import type { CartEntity, CartItemEntity } from '../entities/cart.entity';
import type { CartRepositoryPort } from './cart-repository.port';

@Injectable()
export class CartRepository implements CartRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async getCart(userId: string): Promise<CartEntity> {
    const items = await this.getCartItems(userId);
    const total = items.reduce((sum, item) => sum + Number(item.totalPrice), 0);

    return {
      items,
      totalAmount: total.toFixed(2),
    };
  }

  async getCartItems(userId: string): Promise<CartItemEntity[]> {
    const sql = `select ci.id, ci.product_id, ci.quantity, p.name product_name, p.price unit_price,
        coalesce(pi.image_url, null) image_url
      from cart_items ci
      join products p on p.id = ci.product_id and p.deleted_at is null
      left join lateral (
        select image_url from product_images
        where product_id = p.id and deleted_at is null
        order by is_primary desc, sort_order asc
        limit 1
      ) pi on true
      where ci.user_id = $1 and ci.deleted_at is null
      order by ci.updated_at desc`;
    const { rows } = await this.db.query<CartItemRow>(sql, [userId]);

    return rows.map((row) => this.toItem(row));
  }

  async addItem(userId: string, input: AddCartItemDto): Promise<CartEntity> {
    const quantity = Math.max(1, Math.trunc(input.quantity ?? 1));
    const sql = `insert into cart_items(user_id, product_id, quantity)
      values ($1, $2, $3)
      on conflict (user_id, product_id) where deleted_at is null
      do update set quantity = cart_items.quantity + excluded.quantity, updated_at = now()`;

    await this.db.query(sql, [userId, input.productId, quantity]);

    return this.getCart(userId);
  }

  async updateItem(
    userId: string,
    itemId: string,
    input: UpdateCartItemDto,
  ): Promise<CartEntity> {
    const sql = `update cart_items set quantity = $3, updated_at = now()
      where id = $2 and user_id = $1 and deleted_at is null`;

    await this.db.query(sql, [userId, itemId, input.quantity]);

    return this.getCart(userId);
  }

  async deleteItem(userId: string, itemId: string): Promise<void> {
    const sql = `update cart_items set deleted_at = now(), updated_at = now()
      where id = $2 and user_id = $1 and deleted_at is null`;

    await this.db.query(sql, [userId, itemId]);
  }

  async clearCart(userId: string): Promise<void> {
    const sql =
      'update cart_items set deleted_at = now(), updated_at = now() where user_id = $1 and deleted_at is null';

    await this.db.query(sql, [userId]);
  }

  private toItem(row: CartItemRow): CartItemEntity {
    const unitPrice = Number(row.unit_price);
    const totalPrice = unitPrice * row.quantity;

    return {
      id: row.id,
      productId: row.product_id,
      productName: row.product_name,
      imageUrl: row.image_url,
      quantity: row.quantity,
      unitPrice: unitPrice.toFixed(2),
      totalPrice: totalPrice.toFixed(2),
    };
  }
}

interface CartItemRow {
  id: string;
  product_id: string;
  product_name: string;
  image_url: string | null;
  quantity: number;
  unit_price: string;
}
