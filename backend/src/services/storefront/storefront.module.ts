import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { SagasModule } from '../sagas/sagas.module';
import { CreateHeroHandler } from './commands/handlers/create-hero.handler';
import { StorefrontController } from './controllers/storefront.controller';
import { HeroCreatedHandler } from './events/handlers/hero-created.handler';
import { GetHeroHandler } from './queries/handlers/get-hero.handler';
import { STOREFRONT_REPOSITORY } from './repositories/storefront-repository.port';
import { StorefrontRepository } from './repositories/storefront.repository';

@Module({
  imports: [DatabaseModule, IdentityModule, SagasModule],
  controllers: [StorefrontController],
  providers: [
    CreateHeroHandler,
    GetHeroHandler,
    HeroCreatedHandler,
    { provide: STOREFRONT_REPOSITORY, useClass: StorefrontRepository },
  ],
})
export class StorefrontModule {}
