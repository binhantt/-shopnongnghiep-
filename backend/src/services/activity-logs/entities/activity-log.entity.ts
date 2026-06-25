export interface ActivityLogEntity {
  id: string;
  userId: string | null;
  userName: string | null;
  action: string;
  method: string;
  path: string;
  resource: string | null;
  resourceId: string | null;
  statusCode: number | null;
  query: Record<string, unknown>;
  requestBody: Record<string, unknown>;
  ip: string | null;
  userAgent: string | null;
  isHidden: boolean;
  createdAt: Date;
}
