export interface ActivityLogQueryDto {
  action?: string;
  excludeAction?: string;
  userId?: string;
  resource?: string;
  limit?: number;
  offset?: number;
}

export interface CreateActivityLogDto {
  userId?: string | null;
  action: string;
  method: string;
  path: string;
  resource?: string | null;
  resourceId?: string | null;
  statusCode?: number | null;
  query?: Record<string, unknown>;
  requestBody?: Record<string, unknown>;
  ip?: string | null;
  userAgent?: string | null;
}
