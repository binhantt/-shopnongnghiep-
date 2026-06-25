import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { ObservabilityModule } from '../observability/observability.module';
import { OrdersModule } from '../orders/orders.module';
import { SagasModule } from '../sagas/sagas.module';
import { BulkheadFactory } from '../../shared/bulkheads/bulkhead.factory';
import { CircuitBreakerFactory } from '../../shared/circuit-breakers/circuit-breaker.factory';
import { HttpClient } from '../../shared/http/http-client';
import { ControllerLoggingInterceptor } from '../../shared/logging/controller-logging.interceptor';
import { RetryPolicy } from '../../shared/retry/retry.policy';
import { PayCircuitBreaker } from './circuit-breakers/pay.breaker';
import { PayController } from './pay.controller';
import { PayGatewayService } from './pay-gateway.service';
import { PayService } from './pay.service';
import { PAY_REPOSITORY } from './repositories/pay-repository.port';
import { PayRepository } from './repositories/pay.repository';
import { SePayRootWebhookController } from './sepay-root-webhook.controller';
import { PayTokenService } from './services/pay-token.service';
import { SePayWebhookAuthService } from './services/sepay-webhook-auth.service';

@Module({
  imports: [DatabaseModule, IdentityModule, ObservabilityModule, OrdersModule, SagasModule],
  controllers: [PayController, SePayRootWebhookController],
  providers: [
    PayGatewayService,
    PayCircuitBreaker,
    PayService,
    PayTokenService,
    SePayWebhookAuthService,
    BulkheadFactory,
    CircuitBreakerFactory,
    HttpClient,
    RetryPolicy,
    { provide: PAY_REPOSITORY, useClass: PayRepository },
    { provide: APP_INTERCEPTOR, useClass: ControllerLoggingInterceptor },
  ],
  exports: [PAY_REPOSITORY],
})
export class PayModule {}
