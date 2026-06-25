export interface BulkheadOptions {
  maxConcurrent: number;
  maxQueue: number;
  name: string;
}

export interface Bulkhead {
  execute<T>(operation: () => Promise<T>): Promise<T>;
  getStats(): BulkheadStats;
}

export interface BulkheadStats {
  active: number;
  queued: number;
  maxConcurrent: number;
  maxQueue: number;
}
