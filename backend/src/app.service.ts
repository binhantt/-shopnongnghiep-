import { Inject, Injectable } from '@nestjs/common';
import type { Pool } from 'pg';
import { PG_POOL } from './infrastructure/database/pg-pool.token';

@Injectable()
export class AppService {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getHealth(): Promise<HealthResponse> {
    await this.db.query('select 1');

    return {
      api: 'ok',
      database: 'ok',
      time: new Date().toISOString(),
    };
  }
}

export interface HealthResponse {
  api: 'ok';
  database: 'ok';
  time: string;
}
