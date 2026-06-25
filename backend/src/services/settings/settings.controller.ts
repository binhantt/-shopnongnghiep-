import { Controller, Get, Inject, Param, Patch, Body, UseGuards } from '@nestjs/common';
import { Abac } from '../identity/guards/abac.decorator';
import { AbacGuard } from '../identity/guards/abac.guard';
import type { UpsertSettingDto } from './dto/settings.dto';
import type { SettingsEntity } from './settings.entity';
import { SETTINGS_REPOSITORY } from './repositories/settings-repository.port';
import type { SettingsRepositoryPort } from './repositories/settings-repository.port';

@Controller('settings')
@UseGuards(AbacGuard)
export class SettingsController {
  constructor(
    @Inject(SETTINGS_REPOSITORY)
    private readonly repo: SettingsRepositoryPort,
  ) {}

  @Get()
  @Abac('search', 'settings')
  findAll(): Promise<SettingsEntity[]> {
    return this.repo.findAll();
  }

  @Get(':key')
  @Abac('search', 'settings')
  findOne(@Param('key') key: string): Promise<SettingsEntity | null> {
    return this.repo.findOne(key);
  }

  @Patch(':key')
  @Abac('update', 'settings')
  async upsert(
    @Param('key') key: string,
    @Body() body: UpsertSettingDto,
  ): Promise<{ ok: true }> {
    await this.repo.upsert(key, body);

    return { ok: true };
  }
}
