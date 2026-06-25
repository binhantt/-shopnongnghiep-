import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { AdminOperationNotificationSaga } from './handlers/admin-operation-notification.saga';
import { OrderNotificationSaga } from './handlers/order-notification.saga';
import { PayNotificationSaga } from './handlers/pay-notification.saga';
import { ProductNotificationSaga } from './handlers/product-notification.saga';

@Module({
  imports: [NotificationsModule],
  providers: [
    AdminOperationNotificationSaga,
    OrderNotificationSaga,
    PayNotificationSaga,
    ProductNotificationSaga,
  ],
  exports: [
    AdminOperationNotificationSaga,
    OrderNotificationSaga,
    PayNotificationSaga,
    ProductNotificationSaga,
  ],
})
export class SagasModule {}
