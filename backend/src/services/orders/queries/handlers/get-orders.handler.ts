import { Inject, Injectable } from '@nestjs/common';
import { ORDER_REPOSITORY } from '../../repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../repositories/order-repository.port';
import type { OrderEntity } from '../../entities/order.entity';
import type { GetOrdersQuery } from '../get-orders.query';

@Injectable()
export class GetOrdersHandler {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepositoryPort,
  ) {}

  execute(query: GetOrdersQuery): Promise<OrderEntity[]> {
    return this.repo.searchOrders(query.input);
  }
}
