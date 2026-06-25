import { apiRequest } from "@/shared/api/http-client";
import type { NotificationItem, NotificationScope } from "./types";

export const notificationsApi = {
  list(scope: NotificationScope): Promise<NotificationItem[]> {
    return apiRequest<NotificationItem[]>(`/notifications/${scope}?limit=20`);
  },

  async markAllRead(scope: NotificationScope): Promise<void> {
    await apiRequest<{ ok: true }>(`/notifications/${scope}/read-all`, {
      method: "PATCH",
    });
  },

  async markRead(scope: NotificationScope, id: string): Promise<void> {
    await apiRequest<{ ok: true }>(`/notifications/${scope}/${id}/read`, {
      method: "PATCH",
    });
  },
};
