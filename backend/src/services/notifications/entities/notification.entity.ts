export interface NotificationEvent {
  createdAt: string;
  data: Record<string, unknown>;
  id: string;
  message: string;
  readAt: string | null;
  title: string;
  type: string;
  userId?: string | null;
}
