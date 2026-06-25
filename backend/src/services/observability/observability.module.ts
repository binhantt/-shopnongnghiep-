import {
  Controller,
  Get,
  MiddlewareConsumer,
  Module,
  NestModule,
} from '@nestjs/common';
import { LoggerService, RequestLogger } from './logger';
import { MetricsService } from './metrics';
import { TimingService } from './timing';
import { TracingService } from './tracing';

@Controller('observability')
class ObservabilityController {
  constructor(private readonly metrics: MetricsService) {}

  @Get('metrics')
  getMetrics(): string {
    return this.metrics.getPrometheusText();
  }
}

@Module({
  controllers: [ObservabilityController],
  providers: [LoggerService, MetricsService, RequestLogger, TimingService, TracingService],
  exports: [LoggerService, MetricsService, TimingService, TracingService],
})
export class ObservabilityModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLogger).forRoutes('*');
  }
}
