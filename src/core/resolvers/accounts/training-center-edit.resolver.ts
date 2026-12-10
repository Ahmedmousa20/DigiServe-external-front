import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { TrainingCenterService } from '@core/services/auth/training-course.service';
import { TrainingCenter } from '@shared/models/auth/training-course/training.-course';

/**
 * Resolves an existing training center account for edit mode using the
 * LinkedAccount.RequestNumber (human-facing request number) in the route. The resolved
 * value is exposed under `list.informative` to match the shape the stepper already reads.
 */
export const trainingCenterEditResolver: ResolveFn<{
  informative: TrainingCenter;
} | null> = (route: ActivatedRouteSnapshot) => {
  const service = inject(TrainingCenterService);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) return of(null);
  return service.getByRequestNumber(requestNumber).pipe(
    map((data) => ({ informative: data })),
    catchError(() => of(null))
  );
};
