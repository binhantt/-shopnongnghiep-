import { Injectable } from '@nestjs/common';
import { toPrometheusLabels, toPrometheusMetricName } from './metrics/prometheus';

interface ApiMetric {
  count: number;
  durationMsTotal: number;
}

@Injectable()
export class MetricsService {
  private readonly apiMetrics = new Map<string, ApiMetric>();

  recordApiRequest(input: {
    durationMs: number;
    method: string;
    path: string;
    statusCode: number;
  }): void {
    const key = this.getKey(input.method, input.path, input.statusCode);
    const metric = this.apiMetrics.get(key) ?? {
      count: 0,
      durationMsTotal: 0,
    };

    metric.count += 1;
    metric.durationMsTotal += input.durationMs;
    this.apiMetrics.set(key, metric);
  }

  getPrometheusText(): string {
    const lines = [
      '# HELP api_requests_total Total API requests.',
      '# TYPE api_requests_total counter',
      '# HELP api_request_duration_ms_total Total API request duration in milliseconds.',
      '# TYPE api_request_duration_ms_total counter',
    ];

    for (const [key, metric] of this.apiMetrics.entries()) {
      const labels = this.getLabels(key);
      lines.push(
        `${toPrometheusMetricName('api_requests_total')}{${labels}} ${metric.count}`,
      );
      lines.push(
        `${toPrometheusMetricName('api_request_duration_ms_total')}{${labels}} ${metric.durationMsTotal}`,
      );
    }

    return `${lines.join('\n')}\n`;
  }

  private getKey(method: string, path: string, statusCode: number): string {
    return [method, this.normalizePath(path), String(statusCode)].join('|');
  }

  private getLabels(key: string): string {
    const [method, path, status] = key.split('|');

    return toPrometheusLabels({
      method,
      path,
      status,
    });
  }

  private normalizePath(path: string): string {
    return path
      .replace(/\?.*$/, '')
      .replace(
        /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
        ':id',
      );
  }
}
