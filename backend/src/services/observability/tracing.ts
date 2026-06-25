import { Injectable } from '@nestjs/common';
import { randomBytes, randomUUID } from 'crypto';
import { AsyncLocalStorage } from 'async_hooks';
import { toJaegerTraceContext } from './traces/jaeger';

export interface TraceContext {
  parentSpanId?: string;
  sampled: boolean;
  spanId: string;
  traceId: string;
  traceparent: string;
}

@Injectable()
export class TracingService {
  private readonly storage = new AsyncLocalStorage<TraceContext>();

  getCurrentTrace(): TraceContext | undefined {
    return this.storage.getStore();
  }

  getTraceId(input?: string | string[]): string {
    return this.createTraceContext({ traceparent: input }).traceId;
  }

  getTraceContext(traceId?: string) {
    const current = this.getCurrentTrace();

    return toJaegerTraceContext(traceId ?? current?.traceId ?? this.getTraceId());
  }

  createTraceContext(input: {
    traceId?: string | string[];
    traceparent?: string | string[];
  }): TraceContext {
    const parsed = this.parseTraceparent(input.traceparent);
    const traceId =
      parsed?.traceId ??
      this.getHeaderValue(input.traceId) ??
      this.getHeaderValue(input.traceparent) ??
      randomUUID();
    const spanId = this.createSpanId();
    const sampled = parsed?.sampled ?? true;
    const traceparent = this.createTraceparent({
      sampled,
      spanId,
      traceId,
    });

    return {
      parentSpanId: parsed?.parentSpanId,
      sampled,
      spanId,
      traceId,
      traceparent,
    };
  }

  runWithTrace<T>(trace: TraceContext, callback: () => T): T {
    return this.storage.run(trace, callback);
  }

  private parseTraceparent(
    input?: string | string[],
  ): { parentSpanId: string; sampled: boolean; traceId: string } | null {
    const value = this.getHeaderValue(input);

    if (!value) {
      return null;
    }

    const parts = value.split('-');

    if (
      parts.length !== 4 ||
      parts[0] !== '00' ||
      !/^[0-9a-f]{32}$/i.test(parts[1]) ||
      !/^[0-9a-f]{16}$/i.test(parts[2]) ||
      !/^[0-9a-f]{2}$/i.test(parts[3])
    ) {
      return null;
    }

    return {
      parentSpanId: parts[2],
      sampled: (Number.parseInt(parts[3], 16) & 1) === 1,
      traceId: parts[1].toLowerCase(),
    };
  }

  private createTraceparent(input: {
    sampled: boolean;
    spanId: string;
    traceId: string;
  }): string {
    const flags = input.sampled ? '01' : '00';
    const normalizedTraceId = input.traceId.replaceAll('-', '').toLowerCase();

    return `00-${normalizedTraceId.padEnd(32, '0').slice(0, 32)}-${input.spanId}-${flags}`;
  }

  private createSpanId(): string {
    return randomBytes(8).toString('hex');
  }

  private getHeaderValue(input?: string | string[]): string | undefined {
    if (typeof input === 'string' && input.trim()) {
      return input.trim();
    }

    if (Array.isArray(input) && typeof input[0] === 'string' && input[0]) {
      return input[0].trim();
    }

    return undefined;
  }
}
