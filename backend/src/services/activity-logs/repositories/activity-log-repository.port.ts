import type {
  ActivityLogQueryDto,
  CreateActivityLogDto,
} from '../dto/activity-log.dto';
import type { ActivityLogEntity } from '../entities/activity-log.entity';

export const ACTIVITY_LOG_REPOSITORY = Symbol('ACTIVITY_LOG_REPOSITORY');

export interface ActivityLogRepositoryPort {
  createLog(input: CreateActivityLogDto): Promise<void>;
  searchLogs(input: ActivityLogQueryDto): Promise<ActivityLogEntity[]>;
  setHiddenLog(id: string): Promise<void>;
}
