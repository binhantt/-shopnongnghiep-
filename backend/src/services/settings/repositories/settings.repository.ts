import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type { UpsertSettingDto } from '../dto/settings.dto';
import type { SettingsEntity } from '../settings.entity';
import type { SettingsRepositoryPort } from './settings-repository.port';

@Injectable()
export class SettingsRepository implements SettingsRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async findAll(): Promise<SettingsEntity[]> {
    const { rows } = await this.db.query<SettingsRow>(
      'select key, value, updated_at from system_settings order by key',
    );

    return rows.map((row) => this.toEntity(row));
  }

  async findOne(key: string): Promise<SettingsEntity | null> {
    const { rows } = await this.db.query<SettingsRow>(
      'select key, value, updated_at from system_settings where key = $1',
      [key],
    );

    return rows.length > 0 ? this.toEntity(rows[0]) : null;
  }

  async upsert(key: string, dto: UpsertSettingDto): Promise<void> {
    await this.db.query(
      `insert into system_settings(key, value, updated_at)
       values ($1, $2::jsonb, now())
       on conflict (key) do update set value = $2::jsonb, updated_at = now()`,
      [key, JSON.stringify(dto.value)],
    );
  }

  private toEntity(row: SettingsRow): SettingsEntity {
    return {
      key: row.key,
      value: row.value,
      updatedAt: row.updated_at,
    };
  }
}

interface SettingsRow {
  key: string;
  value: unknown;
  updated_at: string;
}
