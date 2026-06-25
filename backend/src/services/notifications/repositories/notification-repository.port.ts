import type { NotificationEvent } from '../entities/notification.entity';

export const NOTIFICATION_REPOSITORY = Symbol('NOTIFICATION_REPOSITORY');

export interface NotificationRepositoryPort {
  create(input: {
    data: Record<string, unknown>;
    message: string;
    title: string;
    type: string;
    userId: string | null;
  }): Promise<NotificationEvent>;
  findAdmin(limit: number): Promise<NotificationEvent[]>;
  findForUser(userId: string, limit: number): Promise<NotificationEvent[]>;
  markAdminRead(id: string): Promise<void>;
  markAllAdminRead(): Promise<void>;
  markAllUserRead(userId: string): Promise<void>;
  markUserRead(id: string, userId: string): Promise<void>;
}
