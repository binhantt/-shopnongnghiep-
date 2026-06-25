import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ActivityLogModule } from './services/activity-logs/activity-log.module';
import { DashboardModule } from './services/dashboard/dashboard.module';
import { EncryptionModule } from './services/encryption/encryption.module';
import { IdempotencyModule } from './services/idempotency/idempotency.module';
import { RateLimitGuard } from './shared/rate-limit/rate-limit.guard';
import { MtlsModule } from './services/mtls/mtls.module';
import { NotificationsModule } from './services/notifications/notifications.module';
import { ObservabilityModule } from './services/observability/observability.module';
import { CartModule } from './services/cart/cart.module';
import { CategoriesModule } from './services/categories/categories.module';
import { CdcModule } from './services/cdc/cdc.module';
import { ChatbotModule } from './services/chatbot/chatbot.module';
import { ChatMessagesModule } from './services/chat-messages/chat-messages.module';
import { IdentityModule } from './services/identity/identity.module';
import { OrdersModule } from './services/orders/orders.module';
import { PayModule } from './services/pay/pay.module';
import { ProductsModule } from './services/products/products.module';
import { ReportsModule } from './services/reports/reports.module';
import { ReviewsModule } from './services/reviews/reviews.module';
import { SettingsModule } from './services/settings/settings.module';
import { StorefrontModule } from './services/storefront/storefront.module';

@Module({
  imports: [
    ActivityLogModule,
    DashboardModule,
    EncryptionModule,
    IdempotencyModule,
    MtlsModule,
    NotificationsModule,
    ObservabilityModule,
    CdcModule,
    IdentityModule,
    CartModule,
    CategoriesModule,
    ChatbotModule,
    ChatMessagesModule,
    ProductsModule,
    ReportsModule,
    ReviewsModule,
    OrdersModule,
    PayModule,
    SettingsModule,
    StorefrontModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: RateLimitGuard }],
})
export class AppModule {}
