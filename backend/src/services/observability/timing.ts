import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

export interface RequestTiming {
  /** Wall-clock start of the request (Date.now()). */
  startedAt: number;
  /** Accumulated milliseconds spent inside database queries. */
  dbMs: number;
}

@Injectable()
export class TimingService {
  private readonly storage = new AsyncLocalStorage<RequestTiming>();

  /** Create a new timing accumulator and attach it to the current async context. */
  createTiming(): RequestTiming {
    const timing: RequestTiming = { startedAt: Date.now(), dbMs: 0 };
    this.storage.enterWith(timing);
    return timing;
  }

  /** Get the timing accumulator for the current async context, if any. */
  getCurrentTiming(): RequestTiming | undefined {
    return this.storage.getStore();
  }

  /** Add milliseconds to the accumulated DB query time. */
  recordDbQuery(durationMs: number): void {
    const store = this.storage.getStore();

    if (store) {
      store.dbMs += durationMs;
    }
  }
}
