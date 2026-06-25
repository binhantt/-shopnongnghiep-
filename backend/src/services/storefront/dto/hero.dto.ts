import type { HeroActionEntity } from '../entities/hero.entity';

export interface CreateHeroDto {
  eyebrow: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  actions: HeroActionEntity[];
  isActive?: boolean;
}
