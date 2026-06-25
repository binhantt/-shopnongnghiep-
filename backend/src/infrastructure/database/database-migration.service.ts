import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { Pool } from 'pg';
import { getEnv } from '../../shared/env';
import { PG_POOL } from './pg-pool.provider';

@Injectable()
export class DatabaseMigrationService implements OnApplicationBootstrap {
  private readonly logger = new Logger(DatabaseMigrationService.name);

  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.isAutoMigrate()) {
      return;
    }

    await this.ensureDatabaseExists();
    await this.runMigrations();
  }

  private async ensureDatabaseExists(): Promise<void> {
    const databaseName = this.getDatabaseName();

    if (databaseName === 'postgres') {
      return;
    }

    const adminPool = new Pool({ connectionString: this.getAdminUrl() });

    try {
      await this.createDatabaseIfMissing(adminPool, databaseName);
    } finally {
      await adminPool.end();
    }
  }

  private async createDatabaseIfMissing(
    adminPool: Pool,
    databaseName: string,
  ): Promise<void> {
    if (await this.isDatabaseExists(adminPool, databaseName)) {
      return;
    }

    await adminPool.query(
      `create database ${this.getIdentifier(databaseName)}`,
    );
    this.logger.log(`Database da duoc tao: ${databaseName}`);
  }

  private async isDatabaseExists(
    adminPool: Pool,
    databaseName: string,
  ): Promise<boolean> {
    const sql = 'select 1 from pg_database where datname = $1';
    const result = await adminPool.query(sql, [databaseName]);

    return result.rowCount === 1;
  }

  private async runMigrations(): Promise<void> {
    for (const fileName of this.getMigrationFiles()) {
      await this.runMigration(fileName);
    }
  }

  private async runMigration(fileName: string): Promise<void> {
    const sql = this.getMigrationSql(fileName);

    await this.db.query(sql);
    this.logger.log(`Database migration da chay: ${fileName}`);
  }

  private getMigrationFiles(): string[] {
    return readdirSync(this.getMigrationDir())
      .filter((fileName) => fileName.endsWith('.sql'))
      .sort();
  }

  private getMigrationSql(fileName: string): string {
    const path = this.getMigrationPath(fileName);

    return readFileSync(path, 'utf8');
  }

  private getMigrationPath(fileName: string): string {
    const paths = this.getMigrationPaths(fileName);
    const found = paths.find((path) => existsSync(path));

    if (!found) {
      throw new Error(`Không tìm thấy migration ${fileName}`);
    }

    return found;
  }

  private getMigrationDir(): string {
    const paths = [
      join(__dirname, 'migrations'),
      join(process.cwd(), 'src', 'infrastructure', 'database', 'migrations'),
    ];
    const found = paths.find((path) => existsSync(path));

    if (!found) {
      throw new Error('Không tìm thấy thư mục migrations');
    }

    return found;
  }

  private getMigrationPaths(fileName: string): string[] {
    return [
      join(__dirname, 'migrations', fileName),
      join(
        process.cwd(),
        'src',
        'infrastructure',
        'database',
        'migrations',
        fileName,
      ),
    ];
  }

  private getDatabaseName(): string {
    return this.getDatabaseUrl().pathname.replace('/', '');
  }

  private getAdminUrl(): string {
    const adminUrl = getEnv('DATABASE_ADMIN_URL');

    return adminUrl || this.getDefaultAdminUrl();
  }

  private getDefaultAdminUrl(): string {
    const url = this.getDatabaseUrl();

    url.pathname = '/postgres';

    return url.toString();
  }

  private getDatabaseUrl(): URL {
    const url = getEnv(
      'DATABASE_URL',
      'postgres://postgres:postgres@localhost:5432/shopnongnghiep',
    );

    return new URL(url);
  }

  private getIdentifier(value: string): string {
    return `"${value.replaceAll('"', '""')}"`;
  }

  private isAutoMigrate(): boolean {
    if (getEnv('DATABASE_AUTO_MIGRATE', 'true') === 'false') {
      return false;
    }

    return (
      process.env.NODE_ENV !== 'test' ||
      getEnv('DATABASE_AUTO_MIGRATE') === 'true'
    );
  }
}
