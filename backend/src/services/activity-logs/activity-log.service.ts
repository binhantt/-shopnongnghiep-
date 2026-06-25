import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Request } from 'express';
import { AuthCookieService } from '../identity/services/auth-cookie.service';
import type { ActivityLogQueryDto, CreateActivityLogDto } from './dto/activity-log.dto';
import type { ActivityLogEntity } from './entities/activity-log.entity';
import { ACTIVITY_LOG_REPOSITORY } from './repositories/activity-log-repository.port';
import type { ActivityLogRepositoryPort } from './repositories/activity-log-repository.port';

const sensitiveKeys = [
  'authorization',
  'password',
  'currentPassword',
  'newPassword',
  'confirmPassword',
  'token',
  'accessToken',
  'refreshToken',
  'payToken',
  'payRefreshToken',
  'secret',
  'secretKey',
  'signature',
];

@Injectable()
export class ActivityLogService {
  private readonly logger = new Logger(ActivityLogService.name);

  constructor(
    private readonly cookies: AuthCookieService,
    @Inject(ACTIVITY_LOG_REPOSITORY)
    private readonly repo: ActivityLogRepositoryPort,
  ) {}

  searchLogs(query: ActivityLogQueryDto): Promise<ActivityLogEntity[]> {
    return this.repo.searchLogs(query);
  }

  async setHiddenLog(id: string): Promise<void> {
    await this.repo.setHiddenLog(id);

    this.logger.log(
      JSON.stringify({
        event: 'activity_log.hidden',
        logId: id,
      }),
    );
  }

  async recordRequest(
    request: Request,
    statusCode: number | null,
  ): Promise<void> {
    if (this.shouldSkip(request)) {
      return;
    }

    await this.repo.createLog(this.toLog(request, statusCode));
  }

  private toLog(request: Request, statusCode: number | null): CreateActivityLogDto {
    const { resource, resourceId } = this.getResource(request.path);

    return {
      action: this.getAction(request.method),
      ip: request.ip,
      method: request.method,
      path: request.originalUrl || request.url,
      query: this.redact(request.query),
      requestBody: this.redact(request.body),
      resource,
      resourceId,
      statusCode,
      userAgent: request.get('user-agent') ?? null,
      userId: this.getUserId(request),
    };
  }

  private shouldSkip(request: Request): boolean {
    // Skip view/read operations — only log mutations (create, update, delete)
    if (request.method === 'GET') {
      return true;
    }

    return request.path.includes('/activity-logs');
  }

  private getUserId(request: Request): string | null {
    try {
      return this.cookies.getUserId(request);
    } catch {
      return null;
    }
  }

  private getAction(method: string): string {
    const actions: Record<string, string> = {
      DELETE: 'delete',
      GET: 'get',
      PATCH: 'update',
      POST: 'create',
      PUT: 'update',
    };

    return actions[method.toUpperCase()] ?? method.toLowerCase();
  }

  private getResource(path: string): { resource: string | null; resourceId: string | null } {
    const parts = path.replace(/^\/api\/?/, '').replace(/^\/+/, '').split('/');
    const resource = parts[0] || null;
    const resourceId = parts.find((part) => /^[0-9a-f-]{32,36}$/i.test(part)) ?? null;

    return { resource, resourceId };
  }

  private redact(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== 'object') {
      return {};
    }

    return this.redactObject(value as Record<string, unknown>);
  }

  private redactObject(value: Record<string, unknown>): Record<string, unknown> {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        this.isSensitive(key) ? '[hidden]' : this.redactValue(item),
      ]),
    );
  }

  private redactValue(value: unknown): unknown {
    if (Array.isArray(value)) {
      return value.map((item) => this.redactValue(item));
    }

    if (value && typeof value === 'object') {
      return this.redactObject(value as Record<string, unknown>);
    }

    return value;
  }

  private isSensitive(key: string): boolean {
    return sensitiveKeys.some(
      (sensitiveKey) => sensitiveKey.toLowerCase() === key.toLowerCase(),
    );
  }
}
