import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module';
import { NotificationsController } from './controllers/notifications.controller';
import { NOTIFICATION_REPOSITORY } from './repositories/notification-repository.port';
import { NotificationRepository } from './repositories/notification.repository';
import { NotificationStreamService } from './services/notification-stream.service';

@Module({
  imports: [IdentityModule],
  controllers: [NotificationsController],
  providers: [
    NotificationStreamService,
    { provide: NOTIFICATION_REPOSITORY, useClass: NotificationRepository },
  ],
  exports: [NotificationStreamService],
})
export class NotificationsModule {}
