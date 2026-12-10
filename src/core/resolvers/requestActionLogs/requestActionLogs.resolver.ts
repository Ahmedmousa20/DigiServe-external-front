import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';
import { RequestActionLogs } from '@shared/models/features/requestActionLogs/RequestActionLogs';
import { RequestActionLogsService } from '@core/services/requestActionLogs/request-action-logs.service';

export const RequestActionLogsResolver: ResolveFn<RequestActionLogs | null> =
  (route) => {
    const requestLogsService = inject(RequestActionLogsService);

    const requestNumber = route.paramMap.get('requestNumber');
    if (!requestNumber) return of(null);

  return requestLogsService.getLogsByRequestNumber(requestNumber)
  };
