import { Injectable } from '@nestjs/common';
import type {
  CreateOutboxEventInput,
  OutboxEventEntity,
} from './outbox.entity';
import { OutboxRepository } from './outbox.repository';

@Injectable()
export class OutboxService {
  constructor(private readonly repo: OutboxRepository) {}

  append(input: CreateOutboxEventInput): Promise<OutboxEventEntity> {
    return this.repo.create(input);
  }

  listPending(limit?: number): Promise<OutboxEventEntity[]> {
    return this.repo.listPending(limit);
  }

  markProcessed(id: string): Promise<void> {
    return this.repo.markProcessed(id);
  }
}
