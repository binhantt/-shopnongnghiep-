import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import { RepositoryLogger } from '../../../shared/logging/repository-logger';
import { TimingService } from '../../observability/timing';
import type {
  ActivityLogQueryDto,
  CreateActivityLogDto,
} from '../dto/activity-log.dto';
import type { ActivityLogEntity } from '../entities/activity-log.entity';
import type { ActivityLogRepositoryPort } from './activity-log-repository.port';

@Injectable()
export class ActivityLogRepository implements ActivityLogRepositoryPort {
  private readonly log: RepositoryLogger;

  constructor(
    @Inject(PG_POOL) private readonly db: Pool,
    private readonly timing: TimingService,
  ) {
    this.log = new RepositoryLogger(ActivityLogRepository.name, (ms) =>
      this.timing.recordDbQuery(ms),
    );
  }

  async createLog(input: CreateActivityLogDto): Promise<void> {
    return this.log.measure('createLog', async () => {
      const sql = `insert into user_activity_logs(user_id,action,method,path,resource,resource_id,
        status_code,query,request_body,ip,user_agent)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`;

      await this.db.query(sql, [
        input.userId ?? null,
        input.action,
        input.method,
        input.path,
        input.resource ?? null,
        input.resourceId ?? null,
        input.statusCode ?? null,
        input.query ?? {},
        input.requestBody ?? {},
        input.ip ?? null,
        input.userAgent ?? null,
      ]);
    });
  }

  async searchLogs(input: ActivityLogQueryDto): Promise<ActivityLogEntity[]> {
    return this.log.measure('searchLogs', async () => {
      const query = this.getSearchQuery(input);
      const { rows } = await this.db.query<ActivityLogRow>(
        query.sql,
        query.values,
      );

      return rows.map((row) => this.toLog(row));
    });
  }

  async setHiddenLog(id: string): Promise<void> {
    return this.log.measure('setHiddenLog', async () => {
      const sql = `update user_activity_logs
        set is_hidden = true, deleted_at = now()
        where id = $1 and deleted_at is null`;

      await this.db.query(sql, [id]);
    });
  }

  private getSearchQuery(input: ActivityLogQueryDto): QueryData {
    const values: unknown[] = [];
    const where = ['l.deleted_at is null', 'l.is_hidden = false'];

    this.setWhere(where, values, 'l.action', input.action);
    this.setWhereNot(where, values, 'l.action', input.excludeAction);
    this.setWhere(where, values, 'l.user_id', input.userId);
    this.setWhere(where, values, 'l.resource', input.resource);

    return {
      sql: `select ${this.getColumns()} from user_activity_logs l
        left join users u on u.id = l.user_id
        where ${where.join(' and ')}
        order by l.created_at desc limit $${values.length + 1} offset $${values.length + 2}`,
      values: [...values, input.limit ?? 100, input.offset ?? 0],
    };
  }

  private setWhere(
    where: string[],
    values: unknown[],
    column: string,
    value?: string,
  ): void {
    if (!value) {
      return;
    }

    values.push(value);
    where.push(`${column} = $${values.length}`);
  }

  private setWhereNot(
    where: string[],
    values: unknown[],
    column: string,
    value?: string,
  ): void {
    if (!value) {
      return;
    }

    values.push(value);
    where.push(`${column} <> $${values.length}`);
  }

  private getColumns(): string {
    return `l.id,l.user_id,u.full_name as user_name,l.action,l.method,l.path,
      l.resource,l.resource_id,l.status_code,l.query,l.request_body,
      l.ip,l.user_agent,l.is_hidden,l.created_at`;
  }

  private toLog(row: ActivityLogRow): ActivityLogEntity {
    return {
      id: row.id,
      userId: row.user_id,
      userName: row.user_name ?? null,
      action: row.action,
      method: row.method,
      path: row.path,
      resource: row.resource,
      resourceId: row.resource_id,
      statusCode: row.status_code,
      query: row.query ?? {},
      requestBody: row.request_body ?? {},
      ip: row.ip,
      userAgent: row.user_agent,
      isHidden: row.is_hidden,
      createdAt: row.created_at,
    };
  }
}

interface QueryData {
  sql: string;
  values: unknown[];
}

interface ActivityLogRow {
  id: string;
  user_id: string | null;
  user_name: string | null;
  action: string;
  method: string;
  path: string;
  resource: string | null;
  resource_id: string | null;
  status_code: number | null;
  query: Record<string, unknown>;
  request_body: Record<string, unknown>;
  ip: string | null;
  user_agent: string | null;
  is_hidden: boolean;
  created_at: Date;
}
