import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { Bulkhead, BulkheadOptions, BulkheadStats } from './bulkhead.interface';

@Injectable()
export class BulkheadFactory {
  create(options: BulkheadOptions): Bulkhead {
    return new InMemoryBulkhead(options);
  }
}

class InMemoryBulkhead implements Bulkhead {
  private active = 0;
  private readonly queue: Array<() => void> = [];

  constructor(private readonly options: BulkheadOptions) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    await this.acquire();

    try {
      return await operation();
    } finally {
      this.release();
    }
  }

  getStats(): BulkheadStats {
    return {
      active: this.active,
      maxConcurrent: this.options.maxConcurrent,
      maxQueue: this.options.maxQueue,
      queued: this.queue.length,
    };
  }

  private acquire(): Promise<void> {
    if (this.active < this.options.maxConcurrent) {
      this.active += 1;
      return Promise.resolve();
    }

    if (this.queue.length >= this.options.maxQueue) {
      throw new ServiceUnavailableException(
        `${this.options.name} đang quá tải, thử lại sau`,
      );
    }

    return new Promise((resolve) => {
      this.queue.push(() => {
        this.active += 1;
        resolve();
      });
    });
  }

  private release(): void {
    this.active = Math.max(0, this.active - 1);
    const next = this.queue.shift();

    if (next) {
      next();
    }
  }
}
