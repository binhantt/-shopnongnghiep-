export interface JaegerTraceContext {
  traceId: string;
}

export function toJaegerTraceContext(traceId: string): JaegerTraceContext {
  return { traceId };
}
