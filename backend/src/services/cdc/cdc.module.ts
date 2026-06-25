import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { OutboxRepository } from './outbox/outbox.repository';
import { OutboxService } from './outbox/outbox.service';

@Module({
  imports: [DatabaseModule],
  providers: [OutboxRepository, OutboxService],
  exports: [OutboxService],
})
export class CdcModule {}
