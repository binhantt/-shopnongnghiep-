import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { ReportsController } from './controllers/reports.controller';
import { ReportRepository } from './repositories/report.repository';

@Module({
  imports: [DatabaseModule, IdentityModule],
  controllers: [ReportsController],
  providers: [ReportRepository],
})
export class ReportsModule {}
