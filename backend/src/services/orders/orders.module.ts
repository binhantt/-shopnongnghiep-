import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { SagasModule } from '../sagas/sagas.module';
import { CreateCancelReasonHandler } from './commands/handlers/create-cancel-reason.handler';
import { CreateDeliveryTrackingHandler } from './commands/handlers/create-delivery-tracking.handler';
import { CreateOrderHandler } from './commands/handlers/create-order.handler';
import { CreateReturnReasonHandler } from './commands/handlers/create-return-reason.handler';
import { CreateWarehouseExportHandler } from './commands/handlers/create-warehouse-export.handler';
import { UpdateOrderStatusHandler } from './commands/handlers/update-order-status.handler';
import { UpdateMyOrderHandler } from './commands/handlers/update-my-order.handler';
import { OrdersController } from './controllers/orders.controller';
import { OrderCreatedHandler } from './events/handlers/order-created.handler';
import { OrderNoteCreatedHandler } from './events/handlers/order-note-created.handler';
import { OrderStatusUpdatedHandler } from './events/handlers/order-status-updated.handler';
import { GetOrderHandler } from './queries/handlers/get-order.handler';
import { GetOrdersHandler } from './queries/handlers/get-orders.handler';
import { ORDER_REPOSITORY } from './repositories/order-repository.port';
import { OrderRepository } from './repositories/order.repository';

@Module({
  imports: [DatabaseModule, IdentityModule, SagasModule],
  controllers: [OrdersController],
  providers: [
    CreateCancelReasonHandler,
    CreateDeliveryTrackingHandler,
    CreateOrderHandler,
    CreateReturnReasonHandler,
    CreateWarehouseExportHandler,
    GetOrderHandler,
    GetOrdersHandler,
    OrderCreatedHandler,
    OrderNoteCreatedHandler,
    OrderStatusUpdatedHandler,
    UpdateMyOrderHandler,
    UpdateOrderStatusHandler,
    { provide: ORDER_REPOSITORY, useClass: OrderRepository },
  ],
  exports: [ORDER_REPOSITORY],
})
export class OrdersModule {}
