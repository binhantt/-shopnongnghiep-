import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { ObservabilityModule } from '../observability/observability.module';
import { ActivityLogController } from './activity-log.controller';
import { ActivityLogInterceptor } from './activity-log.interceptor';
import { ActivityLogService } from './activity-log.service';
import { ACTIVITY_LOG_REPOSITORY } from './repositories/activity-log-repository.port';
import { ActivityLogRepository } from './repositories/activity-log.repository';

@Module({
  imports: [DatabaseModule, IdentityModule, ObservabilityModule],
  controllers: [ActivityLogController],
  providers: [
    ActivityLogService,
    { provide: ACTIVITY_LOG_REPOSITORY, useClass: ActivityLogRepository },
    { provide: APP_INTERCEPTOR, useClass: ActivityLogInterceptor },
  ],
})
export class ActivityLogModule {}
