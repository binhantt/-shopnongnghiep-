import { Global, Module } from '@nestjs/common';
import { DatabaseMigrationService } from './database-migration.service';
import { PgPoolProvider } from './pg-pool.provider';

@Global()
@Module({
  providers: [PgPoolProvider, DatabaseMigrationService],
  exports: [PgPoolProvider],
})
export class DatabaseModule {}
