import { Injectable, PipeTransform } from '@nestjs/common';
import type { ActivityLogQueryDto } from '../dto/activity-log.dto';

interface RawQuery {
  action?: string;
  excludeAction?: string;
  userId?: string;
  resource?: string;
  limit?: string;
  offset?: string;
}

@Injectable()
export class ActivityLogQueryPipe implements PipeTransform {
  transform(value: RawQuery): ActivityLogQueryDto {
    return {
      action: value.action?.trim() || undefined,
      excludeAction: value.excludeAction?.trim() || undefined,
      limit: Math.min(200, Math.max(1, Number(value.limit ?? 8))),
      offset: Math.max(0, Number(value.offset ?? 0)),
      resource: value.resource?.trim() || undefined,
      userId: value.userId?.trim() || undefined,
    };
  }
}
