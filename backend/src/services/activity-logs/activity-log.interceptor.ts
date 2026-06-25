import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { ActivityLogService } from './activity-log.service';

@Injectable()
export class ActivityLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ActivityLogInterceptor.name);

  constructor(private readonly activityLog: ActivityLogService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      tap(() => {
        this.activityLog
          .recordRequest(request, response.statusCode)
          .catch((error: unknown) => {
            this.logger.error(
              `[ActivityLog] Failed to record request: ${error instanceof Error ? error.message : error}`,
            );
          });
      }),
      catchError((error: unknown) => {
        const status =
          error && typeof error === 'object' && 'status' in error
            ? (error as { status: number }).status
            : 500;

        this.activityLog
          .recordRequest(request, status)
          .catch((logError: unknown) => {
            this.logger.error(
              `[ActivityLog] Failed to record error request: ${logError instanceof Error ? logError.message : logError}`,
            );
          });

        return throwError(() => error);
      }),
    );
  }
}
