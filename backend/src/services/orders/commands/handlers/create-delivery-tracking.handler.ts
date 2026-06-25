import { Inject, Injectable } from '@nestjs/common';
import { OrderNoteCreatedHandler } from '../../events/handlers/order-note-created.handler';
import { OrderNoteCreatedEvent } from '../../events/order-note-created.event';
import { ORDER_REPOSITORY } from '../../repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../repositories/order-repository.port';
import type { CreateDeliveryTrackingCommand } from '../create-delivery-tracking.command';

@Injectable()
export class CreateDeliveryTrackingHandler {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepositoryPort,
    private readonly orderNoteCreated: OrderNoteCreatedHandler,
  ) {}

  async execute(command: CreateDeliveryTrackingCommand): Promise<void> {
    await this.repo.createDeliveryTracking(command.orderId, command.input);
    this.orderNoteCreated.handle(
      new OrderNoteCreatedEvent(command.orderId, 'delivery_tracking'),
    );
  }
}
