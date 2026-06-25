export interface NotificationItem {
  createdAt: string;
  data: Record<string, unknown>;
  id: string;
  message: string;
  readAt: string | null;
  title: string;
  type: string;
  userId?: string | null;
}

export type NotificationScope = "admin" | "me";
