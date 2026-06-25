import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { MtlsMiddleware } from './middlewares/mtls.middleware';

@Module({
  providers: [MtlsMiddleware],
})
export class MtlsModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(MtlsMiddleware).forRoutes('*');
  }
}
