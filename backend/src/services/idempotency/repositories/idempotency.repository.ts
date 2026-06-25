import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';

export interface IdempotencyRecord {
  id: string;
  key: string;
  requestHash: string;
  responseBody: unknown;
  responseStatus: number | null;
  status: 'pending' | 'completed';
}

@Injectable()
export class IdempotencyRepository {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async claim(input: {
    key: string;
    requestHash: string;
    ttlSeconds: number;
  }): Promise<
    | { claimed: true; record: IdempotencyRecord }
    | { claimed: false; record: IdempotencyRecord | null }
  > {
    const sql = `insert into idempotency_keys(idempotency_key,request_hash,status,expires_at)
      values ($1,$2,'pending',now() + ($3::int * interval '1 second'))
      on conflict (idempotency_key) do nothing
      returning id,idempotency_key,request_hash,status,response_status,response_body`;
    const inserted = await this.db.query<IdempotencyRow>(sql, [
      input.key,
      input.requestHash,
      input.ttlSeconds,
    ]);

    if (inserted.rows[0]) {
      return { claimed: true, record: this.toRecord(inserted.rows[0]) };
    }

    const existing = await this.findByKey(input.key);

    return { claimed: false, record: existing };
  }

  async complete(input: {
    key: string;
    responseBody: unknown;
    responseStatus: number;
  }): Promise<void> {
    const sql = `update idempotency_keys
      set status = 'completed',
        response_status = $2,
        response_body = $3,
        updated_at = now()
      where idempotency_key = $1
        and status = 'pending'`;

    await this.db.query(sql, [
      input.key,
      input.responseStatus,
      JSON.stringify(input.responseBody ?? null),
    ]);
  }

  async releasePending(key: string): Promise<void> {
    await this.db.query(
      `delete from idempotency_keys
        where idempotency_key = $1
          and status = 'pending'`,
      [key],
    );
  }

  private async findByKey(key: string): Promise<IdempotencyRecord | null> {
    const sql = `select id,idempotency_key,request_hash,status,response_status,response_body
      from idempotency_keys
      where idempotency_key = $1
        and expires_at > now()`;
    const { rows } = await this.db.query<IdempotencyRow>(sql, [key]);

    return rows[0] ? this.toRecord(rows[0]) : null;
  }

  private toRecord(row: IdempotencyRow): IdempotencyRecord {
    return {
      id: row.id,
      key: row.idempotency_key,
      requestHash: row.request_hash,
      responseBody: row.response_body,
      responseStatus: row.response_status,
      status: row.status,
    };
  }
}

interface IdempotencyRow {
  id: string;
  idempotency_key: string;
  request_hash: string;
  response_body: unknown;
  response_status: number | null;
  status: 'pending' | 'completed';
}
