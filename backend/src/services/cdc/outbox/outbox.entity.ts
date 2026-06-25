export interface OutboxEventEntity {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: Record<string, unknown>;
  headers: Record<string, unknown>;
  status: 'pending' | 'processed' | 'failed';
  createdAt: Date;
  processedAt: Date | null;
}

export interface CreateOutboxEventInput {
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: Record<string, unknown>;
  headers?: Record<string, unknown>;
}
