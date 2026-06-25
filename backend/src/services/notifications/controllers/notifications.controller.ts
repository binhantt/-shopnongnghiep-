import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  Req,
  Sse,
  UseGuards,
} from '@nestjs/common';
import type { MessageEvent } from '@nestjs/common';
import type { Request } from 'express';
import { Observable } from 'rxjs';
import { Abac } from '../../identity/guards/abac.decorator';
import { AbacGuard } from '../../identity/guards/abac.guard';
import { AuthCookieService } from '../../identity/services/auth-cookie.service';
import type { NotificationEvent } from '../entities/notification.entity';
import { NotificationStreamService } from '../services/notification-stream.service';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly cookies: AuthCookieService,
    private readonly notifications: NotificationStreamService,
  ) {}

  @Get('me')
  @UseGuards(AbacGuard)
  @Abac('read', 'notifications')
  getMine(
    @Req() request: Request,
    @Query('limit') limit?: string,
  ): Promise<NotificationEvent[]> {
    return this.notifications.findForUser(
      this.cookies.getUserId(request),
      this.getLimit(limit),
    );
  }

  @Get('admin')
  @UseGuards(AbacGuard)
  @Abac('read', 'notifications')
  getAdmin(@Query('limit') limit?: string): Promise<NotificationEvent[]> {
    return this.notifications.findAdmin(this.getLimit(limit));
  }

  @Patch('me/:id/read')
  @UseGuards(AbacGuard)
  @Abac('update', 'notifications')
  async markMineRead(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ ok: true }> {
    await this.notifications.markUserRead(id, this.cookies.getUserId(request));

    return { ok: true };
  }

  @Patch('me/read-all')
  @UseGuards(AbacGuard)
  @Abac('update', 'notifications')
  async markAllMineRead(@Req() request: Request): Promise<{ ok: true }> {
    await this.notifications.markAllUserRead(this.cookies.getUserId(request));

    return { ok: true };
  }

  @Patch('admin/:id/read')
  @UseGuards(AbacGuard)
  @Abac('update', 'notifications')
  async markAdminRead(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ ok: true }> {
    await this.notifications.markAdminRead(id);

    return { ok: true };
  }

  @Patch('admin/read-all')
  @UseGuards(AbacGuard)
  @Abac('update', 'notifications')
  async markAllAdminRead(): Promise<{ ok: true }> {
    await this.notifications.markAllAdminRead();

    return { ok: true };
  }

  @Sse('stream')
  stream(@Req() request: Request): Observable<MessageEvent> {
    const userId = this.cookies.getUserId(request);

    return this.notifications.streamForUser(userId);
  }

  private getLimit(value?: string): number {
    const limit = Number(value ?? 20);

    if (!Number.isFinite(limit)) {
      return 20;
    }

    return Math.min(50, Math.max(1, Math.trunc(limit)));
  }
}
