import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { DashboardController } from './dashboard.controller';
import { DASHBOARD_REPOSITORY } from './repositories/dashboard-repository.port';
import { DashboardRepository } from './repositories/dashboard.repository';

@Module({
  imports: [DatabaseModule, IdentityModule],
  controllers: [DashboardController],
  providers: [
    { provide: DASHBOARD_REPOSITORY, useClass: DashboardRepository },
  ],
})
export class DashboardModule {}
