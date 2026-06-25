import type { CreateHeroDto } from '../dto/hero.dto';
import type { HeroContentEntity } from '../entities/hero.entity';

export const STOREFRONT_REPOSITORY = Symbol('STOREFRONT_REPOSITORY');

export interface StorefrontRepositoryPort {
  getHero(): Promise<HeroContentEntity | null>;
  createHero(input: CreateHeroDto): Promise<HeroContentEntity>;
}
