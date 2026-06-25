import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type { OrderEntity } from '../../entities/order.entity';
import { ORDER_REPOSITORY } from '../../repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../repositories/order-repository.port';
import type { UpdateMyOrderCommand } from '../update-my-order.command';

@Injectable()
export class UpdateMyOrderHandler {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepositoryPort,
  ) {}

  async execute(command: UpdateMyOrderCommand): Promise<OrderEntity> {
    if (!command.input.shippingAddress.trim()) {
      throw new BadRequestException('Địa chỉ giao hàng không hợp lệ');
    }

    if (!command.input.items.some((item) => item.quantity > 0)) {
      throw new BadRequestException('Đơn hàng phải còn ít nhất 1 sản phẩm');
    }

    return this.repo.updateMyOrder(command.id, command.input);
  }
}
