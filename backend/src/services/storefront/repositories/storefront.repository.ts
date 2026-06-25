import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type { CreateHeroDto } from '../dto/hero.dto';
import type { HeroContentEntity } from '../entities/hero.entity';
import type { StorefrontRepositoryPort } from './storefront-repository.port';

@Injectable()
export class StorefrontRepository implements StorefrontRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async getHero(): Promise<HeroContentEntity | null> {
    const sql = `select eyebrow,title,description,image_url,actions
      from storefront_heroes
      where is_active = true and deleted_at is null
      order by updated_at desc limit 1`;
    const { rows } = await this.db.query<HeroRow>(sql);

    return rows[0] ? this.toHero(rows[0]) : null;
  }

  async createHero(input: CreateHeroDto): Promise<HeroContentEntity> {
    const sql = `insert into storefront_heroes(eyebrow,title,description,image_url,actions,is_active)
      values ($1,$2,$3,$4,$5,$6) returning eyebrow,title,description,image_url,actions`;
    const { rows } = await this.db.query<HeroRow>(sql, [
      input.eyebrow,
      input.title,
      input.description,
      input.imageUrl ?? null,
      JSON.stringify(input.actions),
      input.isActive ?? true,
    ]);

    return this.toHero(rows[0]);
  }

  private toHero(row: HeroRow): HeroContentEntity {
    return {
      eyebrow: row.eyebrow,
      title: row.title,
      description: row.description,
      imageUrl: row.image_url,
      actions: row.actions,
    };
  }
}

interface HeroRow {
  eyebrow: string;
  title: string;
  description: string;
  image_url: string | null;
  actions: HeroContentEntity['actions'];
}
