import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ORDER_REPOSITORY } from '../../repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../repositories/order-repository.port';
import type { OrderEntity } from '../../entities/order.entity';
import type { GetOrderQuery } from '../get-order.query';

@Injectable()
export class GetOrderHandler {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepositoryPort,
  ) {}

  async execute(query: GetOrderQuery): Promise<OrderEntity> {
    const order = await this.repo.getOrderById(query.id, query.include);

    if (!order) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }

    return order;
  }
}
