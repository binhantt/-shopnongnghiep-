import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { SettingsController } from './settings.controller';
import { SETTINGS_REPOSITORY } from './repositories/settings-repository.port';
import { SettingsRepository } from './repositories/settings.repository';

@Module({
  imports: [DatabaseModule, IdentityModule],
  controllers: [SettingsController],
  providers: [
    { provide: SETTINGS_REPOSITORY, useClass: SettingsRepository },
  ],
  exports: [SETTINGS_REPOSITORY],
})
export class SettingsModule {}
