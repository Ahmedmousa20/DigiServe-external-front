import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { InformativeModificationService } from '@core/services/features/exhibition/informative-modification.service';
import { LectureService } from '@core/services/Lecture/lecture.service';

function getParam(route: any, key: string): string | null {
  while (route) {
    const value = route.paramMap.get(key);
    if (value) return value;
    route = route.parent;
  }
  return null;
}

export const lectureModificationResolver: ResolveFn<any> = (route) => {
  const lectureService = inject(LectureService);
  const modificationService = inject(InformativeModificationService);

  const lectureRequestNumber = getParam(route, 'lectureRequestNumber');
  const modificationId = getParam(route, 'informativeModificationRequestNumber');
  const requestNumber = getParam(route, 'requestNumber'); // draft mode
  if (!lectureRequestNumber) throw new Error('lectureRequestNumber is required');

  return forkJoin({
    lecture: lectureService.getLecturePreview(lectureRequestNumber),
   // informativeDetails: lectureService.getDetailsByRequestNumber(lectureRequestNumber),

    modification: modificationId
      ? modificationService.getInfoByRequestNumber(modificationId).pipe(catchError(() => of(null)))
      : of(null),

    draft: requestNumber
      ? modificationService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
  });
};

