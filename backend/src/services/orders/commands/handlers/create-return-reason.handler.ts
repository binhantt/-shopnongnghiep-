import { Inject, Injectable } from '@nestjs/common';
import { OrderNoteCreatedHandler } from '../../events/handlers/order-note-created.handler';
import { OrderNoteCreatedEvent } from '../../events/order-note-created.event';
import { ORDER_REPOSITORY } from '../../repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../repositories/order-repository.port';
import type { CreateReturnReasonCommand } from '../create-return-reason.command';

@Injectable()
export class CreateReturnReasonHandler {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepositoryPort,
    private readonly orderNoteCreated: OrderNoteCreatedHandler,
  ) {}

  async execute(command: CreateReturnReasonCommand): Promise<void> {
    await this.repo.createReturnReason(command.orderId, command.input);
    this.orderNoteCreated.handle(
      new OrderNoteCreatedEvent(command.orderId, 'return_reason'),
    );
  }
}
