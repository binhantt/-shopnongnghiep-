import { Inject, Injectable } from '@nestjs/common';
import type { OrderEntity } from '../../entities/order.entity';
import { OrderCreatedHandler } from '../../events/handlers/order-created.handler';
import { OrderCreatedEvent } from '../../events/order-created.event';
import { ORDER_REPOSITORY } from '../../repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../repositories/order-repository.port';
import type { CreateOrderCommand } from '../create-order.command';

@Injectable()
export class CreateOrderHandler {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepositoryPort,
    private readonly orderCreated: OrderCreatedHandler,
  ) {}

  async execute(command: CreateOrderCommand): Promise<OrderEntity> {
    const order = await this.repo.createOrder(command.input);

    this.orderCreated.handle(new OrderCreatedEvent(order));

    return order;
  }
}
