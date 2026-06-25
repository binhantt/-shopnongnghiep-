import { Inject, Injectable } from '@nestjs/common';
import type { HeroContentEntity } from '../../entities/hero.entity';
import { HeroCreatedHandler } from '../../events/handlers/hero-created.handler';
import { HeroCreatedEvent } from '../../events/hero-created.event';
import { STOREFRONT_REPOSITORY } from '../../repositories/storefront-repository.port';
import type { StorefrontRepositoryPort } from '../../repositories/storefront-repository.port';
import type { CreateHeroCommand } from '../create-hero.command';

@Injectable()
export class CreateHeroHandler {
  constructor(
    @Inject(STOREFRONT_REPOSITORY)
    private readonly repo: StorefrontRepositoryPort,
    private readonly heroCreated: HeroCreatedHandler,
  ) {}

  async execute(command: CreateHeroCommand): Promise<HeroContentEntity> {
    const hero = await this.repo.createHero(command.input);

    this.heroCreated.handle(new HeroCreatedEvent(hero));

    return hero;
  }
}
