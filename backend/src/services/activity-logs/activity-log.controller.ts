import { Controller, Delete, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { Abac } from '../identity/guards/abac.decorator';
import { AbacGuard } from '../identity/guards/abac.guard';
import type { ActivityLogQueryDto } from './dto/activity-log.dto';
import type { ActivityLogEntity } from './entities/activity-log.entity';
import { ActivityLogQueryPipe } from './pipes/activity-log-query.pipe';
import { ActivityLogService } from './activity-log.service';

@Controller('activity-logs')
@UseGuards(AbacGuard)
export class ActivityLogController {
  constructor(private readonly service: ActivityLogService) {}

  @Get()
  @Abac('search', 'activity_logs')
  searchLogs(
    @Query(ActivityLogQueryPipe) query: ActivityLogQueryDto,
  ): Promise<ActivityLogEntity[]> {
    return this.service.searchLogs(query);
  }

  @Delete(':id')
  @Abac('delete', 'activity_logs')
  async hideLog(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ ok: true }> {
    await this.service.setHiddenLog(id);

    return { ok: true };
  }
}
