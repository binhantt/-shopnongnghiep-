import type { HeroContentEntity } from '../entities/hero.entity';

export class HeroCreatedEvent {
  constructor(readonly hero: HeroContentEntity) {}
}
