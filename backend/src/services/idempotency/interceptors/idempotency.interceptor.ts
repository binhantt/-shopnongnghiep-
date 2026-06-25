import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { catchError, from, mergeMap, Observable, of, throwError } from 'rxjs';
import { IdempotencyService } from '../services/idempotency.service';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private readonly idempotency: IdempotencyService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    if (!this.idempotency.getKey(request)) {
      return next.handle();
    }

    return from(this.idempotency.start(request)).pipe(
      mergeMap((result) => {
        if (!result.key) {
          return next.handle();
        }

        response.setHeader('Idempotency-Key', result.key);

        if (result.replay && result.record) {
          response.setHeader('Idempotency-Replayed', 'true');

          if (result.record.responseStatus) {
            response.status(result.record.responseStatus);
          }

          return of(result.record.responseBody);
        }

        response.setHeader('Idempotency-Replayed', 'false');

        return next.handle().pipe(
          mergeMap((body: unknown) =>
            from(
              this.idempotency.complete({
                key: result.key,
                responseBody: body,
                responseStatus: response.statusCode,
              }),
            ).pipe(mergeMap(() => of(body))),
          ),
          catchError((error: unknown) =>
            from(this.idempotency.releasePending(result.key)).pipe(
              mergeMap(() => throwError(() => error)),
            ),
          ),
        );
      }),
    );
  }
}
