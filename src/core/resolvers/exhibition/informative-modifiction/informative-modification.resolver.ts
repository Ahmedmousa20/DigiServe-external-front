import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { InformativeModificationService } from '@core/services/features/exhibition/informative-modification.service';

function getParam(route: any, key: string): string | null {
  while (route) {
    const value = route.paramMap.get(key);
    if (value) return value;
    route = route.parent;
  }
  return null;
}

export const informativeModificationResolver: ResolveFn<any> = (route) => {
  const informativeService = inject(InformativeService);
  const modificationService = inject(InformativeModificationService);

  const informativeId = getParam(route, 'informativeRequestNumber');
  const modificationId = getParam(route, 'informativeModificationRequestNumber');
  const requestNumber = getParam(route, 'requestNumber'); // draft mode
  if (!informativeId) throw new Error('informativeId is required');

  return forkJoin({
    informative: informativeService.getInfoByRequestNumber(informativeId),
    informativeDetails: informativeService.getDetailsByRequestNumber(informativeId),

    modification: modificationId
      ? modificationService.getInfoByRequestNumber(modificationId).pipe(catchError(() => of(null)))
      : of(null),

    draft: requestNumber
      ? modificationService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
  });
};

export const informativCancellationResolver: ResolveFn<any> = (route) => {
  const informativeService = inject(InformativeService);

  const informativeId = getParam(route, 'informativeRequestNumber');


  if (!informativeId) throw new Error('informativeId is required');

  return forkJoin({
    informative: informativeService.getInfoByRequestNumber(informativeId),

  });
};
