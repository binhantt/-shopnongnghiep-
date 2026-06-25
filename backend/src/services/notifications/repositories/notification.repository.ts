import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type { NotificationEvent } from '../entities/notification.entity';
import type { NotificationRepositoryPort } from './notification-repository.port';

@Injectable()
export class NotificationRepository implements NotificationRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async create(input: {
    data: Record<string, unknown>;
    message: string;
    title: string;
    type: string;
    userId: string | null;
  }): Promise<NotificationEvent> {
    const sql = `insert into notifications(user_id,type,title,message,data)
      values ($1,$2,$3,$4,$5)
      returning id,user_id,type,title,message,data,read_at,created_at`;
    const { rows } = await this.db.query<NotificationRow>(sql, [
      input.userId,
      input.type,
      input.title,
      input.message,
      input.data,
    ]);

    return this.toNotification(rows[0]);
  }

  async findAdmin(limit: number): Promise<NotificationEvent[]> {
    const sql = `select id,user_id,type,title,message,data,read_at,created_at
      from notifications
      where user_id is null
      order by created_at desc
      limit $1`;
    const { rows } = await this.db.query<NotificationRow>(sql, [limit]);

    return rows.map((row) => this.toNotification(row));
  }

  async findForUser(userId: string, limit: number): Promise<NotificationEvent[]> {
    const sql = `select id,user_id,type,title,message,data,read_at,created_at
      from notifications
      where user_id = $1
      order by created_at desc
      limit $2`;
    const { rows } = await this.db.query<NotificationRow>(sql, [
      userId,
      limit,
    ]);

    return rows.map((row) => this.toNotification(row));
  }

  async markAdminRead(id: string): Promise<void> {
    await this.db.query(
      'update notifications set read_at = coalesce(read_at, now()) where id = $1 and user_id is null',
      [id],
    );
  }

  async markAllAdminRead(): Promise<void> {
    await this.db.query(
      'update notifications set read_at = coalesce(read_at, now()) where user_id is null and read_at is null',
    );
  }

  async markAllUserRead(userId: string): Promise<void> {
    await this.db.query(
      `update notifications set read_at = coalesce(read_at, now())
        where user_id = $1 and read_at is null`,
      [userId],
    );
  }

  async markUserRead(id: string, userId: string): Promise<void> {
    await this.db.query(
      `update notifications set read_at = coalesce(read_at, now())
        where id = $1 and user_id = $2`,
      [id, userId],
    );
  }

  private toNotification(row: NotificationRow): NotificationEvent {
    return {
      createdAt: row.created_at.toISOString(),
      data: row.data ?? {},
      id: row.id,
      message: row.message,
      readAt: row.read_at?.toISOString() ?? null,
      title: row.title,
      type: row.type,
      userId: row.user_id,
    };
  }
}

interface NotificationRow {
  id: string;
  user_id: string | null;
  type: string;
  title: string;
  message: string;
  data: Record<string, unknown>;
  read_at: Date | null;
  created_at: Date;
}
