import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { OrderCreatedHandler } from '../orders/events/handlers/order-created.handler';
import { OrdersModule } from '../orders/orders.module';
import { PayModule } from '../pay/pay.module';
import { SagasModule } from '../sagas/sagas.module';
import { CartController } from './controllers/cart.controller';
import { AddCartItemHandler } from './commands/handlers/add-cart-item.handler';
import { CheckoutCartHandler } from './commands/handlers/checkout-cart.handler';
import { DeleteCartItemHandler } from './commands/handlers/delete-cart-item.handler';
import { UpdateCartItemHandler } from './commands/handlers/update-cart-item.handler';
import { CartCheckedOutHandler } from './events/handlers/cart-checked-out.handler';
import { CartUpdatedHandler } from './events/handlers/cart-updated.handler';
import { GetCartHandler } from './queries/handlers/get-cart.handler';
import { CART_REPOSITORY } from './repositories/cart-repository.port';
import { CartRepository } from './repositories/cart.repository';

@Module({
  imports: [DatabaseModule, IdentityModule, OrdersModule, PayModule, SagasModule],
  controllers: [CartController],
  providers: [
    AddCartItemHandler,
    CartCheckedOutHandler,
    CartUpdatedHandler,
    CheckoutCartHandler,
    DeleteCartItemHandler,
    GetCartHandler,
    OrderCreatedHandler,
    UpdateCartItemHandler,
    { provide: CART_REPOSITORY, useClass: CartRepository },
  ],
})
export class CartModule {}
