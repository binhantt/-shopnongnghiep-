export function toPrometheusMetricName(value: string): string {
  return value.replace(/[^a-zA-Z0-9_:]/g, '_');
}

export function toPrometheusLabels(labels: Record<string, string>): string {
  return Object.entries(labels)
    .map(([key, value]) => `${key}="${value.replace(/["\\]/g, '')}"`)
    .join(',');
}
