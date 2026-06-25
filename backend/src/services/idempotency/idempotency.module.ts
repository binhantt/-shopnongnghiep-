import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdempotencyInterceptor } from './interceptors/idempotency.interceptor';
import { IdempotencyRepository } from './repositories/idempotency.repository';
import { IdempotencyService } from './services/idempotency.service';

@Module({
  imports: [DatabaseModule],
  providers: [
    IdempotencyRepository,
    IdempotencyService,
    { provide: APP_INTERCEPTOR, useClass: IdempotencyInterceptor },
  ],
  exports: [IdempotencyService],
})
export class IdempotencyModule {}
