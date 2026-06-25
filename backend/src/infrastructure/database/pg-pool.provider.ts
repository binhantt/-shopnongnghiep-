import { Provider } from '@nestjs/common';
import { Pool } from 'pg';
import { getEnv } from '../../shared/env';
import { PG_POOL } from './pg-pool.token';
export { PG_POOL } from './pg-pool.token';

export const PgPoolProvider: Provider = {
  provide: PG_POOL,
  useFactory: () => {
    return new Pool({
      connectionString: getEnv(
        'DATABASE_URL',
        'postgres://postgres:postgres@localhost:5432/shopnongnghiep',
      ),
      max: Number(getEnv('DATABASE_POOL_MAX', '10')),
      idleTimeoutMillis: Number(getEnv('DATABASE_IDLE_MS', '30000')),
    });
  },
};
