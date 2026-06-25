import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type {
  CreateOutboxEventInput,
  OutboxEventEntity,
} from './outbox.entity';

@Injectable()
export class OutboxRepository {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async create(input: CreateOutboxEventInput): Promise<OutboxEventEntity> {
    const sql = `insert into outbox_events(
        aggregate_type, aggregate_id, event_type, payload, headers
      ) values ($1,$2,$3,$4,$5)
      returning ${this.getColumns()}`;
    const { rows } = await this.db.query<OutboxEventRow>(sql, [
      input.aggregateType,
      input.aggregateId,
      input.eventType,
      JSON.stringify(input.payload),
      JSON.stringify(input.headers ?? {}),
    ]);

    return this.toEvent(rows[0]);
  }

  async listPending(limit = 100): Promise<OutboxEventEntity[]> {
    const sql = `select ${this.getColumns()} from outbox_events
      where status = 'pending'
      order by created_at asc
      limit $1`;
    const { rows } = await this.db.query<OutboxEventRow>(sql, [limit]);

    return rows.map((row) => this.toEvent(row));
  }

  async markProcessed(id: string): Promise<void> {
    await this.db.query(
      `update outbox_events
        set status = 'processed', processed_at = now()
        where id = $1`,
      [id],
    );
  }

  private getColumns(): string {
    return `id,aggregate_type,aggregate_id,event_type,payload,headers,status,
      created_at,processed_at`;
  }

  private toEvent(row: OutboxEventRow): OutboxEventEntity {
    return {
      id: row.id,
      aggregateType: row.aggregate_type,
      aggregateId: row.aggregate_id,
      eventType: row.event_type,
      payload: row.payload ?? {},
      headers: row.headers ?? {},
      status: row.status,
      createdAt: row.created_at,
      processedAt: row.processed_at,
    };
  }
}

interface OutboxEventRow {
  id: string;
  aggregate_type: string;
  aggregate_id: string;
  event_type: string;
  payload: Record<string, unknown>;
  headers: Record<string, unknown>;
  status: 'pending' | 'processed' | 'failed';
  created_at: Date;
  processed_at: Date | null;
}
