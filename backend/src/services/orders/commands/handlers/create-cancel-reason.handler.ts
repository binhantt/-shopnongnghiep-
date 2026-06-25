import { Inject, Injectable } from '@nestjs/common';
import { OrderNoteCreatedHandler } from '../../events/handlers/order-note-created.handler';
import { OrderNoteCreatedEvent } from '../../events/order-note-created.event';
import { ORDER_REPOSITORY } from '../../repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../repositories/order-repository.port';
import type { CreateCancelReasonCommand } from '../create-cancel-reason.command';

@Injectable()
export class CreateCancelReasonHandler {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepositoryPort,
    private readonly orderNoteCreated: OrderNoteCreatedHandler,
  ) {}

  async execute(command: CreateCancelReasonCommand): Promise<void> {
    await this.repo.createCancelReason(command.orderId, command.input);
    this.orderNoteCreated.handle(
      new OrderNoteCreatedEvent(command.orderId, 'cancel_reason'),
    );
  }
}
