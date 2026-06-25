import { Injectable, PipeTransform } from '@nestjs/common';
import type { DashboardQueryDto } from '../dto/dashboard.dto';

interface RawQuery {
  from?: string;
  to?: string;
  period?: string;
}

@Injectable()
export class DashboardQueryPipe implements PipeTransform {
  transform(value: RawQuery): DashboardQueryDto {
    return {
      from: value.from?.trim() || undefined,
      to: value.to?.trim() || undefined,
      period: this.parsePeriod(value.period),
    };
  }

  private parsePeriod(value?: string): 'day' | 'week' | 'month' | undefined {
    if (value === 'day' || value === 'week' || value === 'month') {
      return value;
    }

    return undefined;
  }
}
