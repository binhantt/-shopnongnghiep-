import { Inject, Injectable } from '@nestjs/common';
import type { OrderEntity } from '../../entities/order.entity';
import { OrderStatusUpdatedHandler } from '../../events/handlers/order-status-updated.handler';
import { OrderStatusUpdatedEvent } from '../../events/order-status-updated.event';
import { ORDER_REPOSITORY } from '../../repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../repositories/order-repository.port';
import type { UpdateOrderStatusCommand } from '../update-order-status.command';

@Injectable()
export class UpdateOrderStatusHandler {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepositoryPort,
    private readonly orderStatusUpdated: OrderStatusUpdatedHandler,
  ) {}

  async execute(command: UpdateOrderStatusCommand): Promise<OrderEntity> {
    const order = await this.repo.updateStatus(command.id, command.input);

    this.orderStatusUpdated.handle(new OrderStatusUpdatedEvent(order));

    return order;
  }
}
