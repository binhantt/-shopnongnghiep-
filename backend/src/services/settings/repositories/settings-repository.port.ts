import type { UpsertSettingDto } from '../dto/settings.dto';
import type { SettingsEntity } from '../settings.entity';

export const SETTINGS_REPOSITORY = Symbol('SETTINGS_REPOSITORY');

export interface SettingsRepositoryPort {
  findAll(): Promise<SettingsEntity[]>;
  findOne(key: string): Promise<SettingsEntity | null>;
  upsert(key: string, dto: UpsertSettingDto): Promise<void>;
}
