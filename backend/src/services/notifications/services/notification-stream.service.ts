import { Inject, Injectable } from '@nestjs/common';
import type { MessageEvent } from '@nestjs/common';
import { filter, map, Observable, Subject } from 'rxjs';
import type { NotificationEvent } from '../entities/notification.entity';
import { NOTIFICATION_REPOSITORY } from '../repositories/notification-repository.port';
import type { NotificationRepositoryPort } from '../repositories/notification-repository.port';

@Injectable()
export class NotificationStreamService {
  private readonly events = new Subject<NotificationEvent>();

  constructor(
    @Inject(NOTIFICATION_REPOSITORY)
    private readonly repo: NotificationRepositoryPort,
  ) {}

  async publish(input: {
    data?: Record<string, unknown>;
    message: string;
    title: string;
    type: string;
    userId?: string | null;
  }): Promise<NotificationEvent> {
    const event = await this.repo.create({
      data: input.data ?? {},
      message: input.message,
      title: input.title,
      type: input.type,
      userId: input.userId ?? null,
    });

    this.events.next(event);

    return event;
  }

  findAdmin(limit: number): Promise<NotificationEvent[]> {
    return this.repo.findAdmin(limit);
  }

  findForUser(userId: string, limit: number): Promise<NotificationEvent[]> {
    return this.repo.findForUser(userId, limit);
  }

  markAdminRead(id: string): Promise<void> {
    return this.repo.markAdminRead(id);
  }

  markAllAdminRead(): Promise<void> {
    return this.repo.markAllAdminRead();
  }

  markAllUserRead(userId: string): Promise<void> {
    return this.repo.markAllUserRead(userId);
  }

  markUserRead(id: string, userId: string): Promise<void> {
    return this.repo.markUserRead(id, userId);
  }

  streamForUser(userId: string): Observable<MessageEvent> {
    return this.events.pipe(
      filter((event) => event.userId === userId),
      map((event) => ({
        data: event,
        id: event.id,
        type: event.type,
      })),
    );
  }
}
