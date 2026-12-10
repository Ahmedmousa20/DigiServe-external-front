import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { CharitableOrgnizationService } from '@core/services/auth/charitable-organization.service';
import { CharitableOrganization } from '@shared/models/auth/charitable-organization/charitable-organization';

/**
 * Resolves an existing charitable organization account for edit mode using the
 * LinkedAccount.RequestNumber (human-facing request number) in the route. The resolved
 * value is exposed under `list.informative` to match the shape the stepper already reads.
 */
export const charitableOrganizationEditResolver: ResolveFn<{
  informative: CharitableOrganization;
} | null> = (route: ActivatedRouteSnapshot) => {
  const service = inject(CharitableOrgnizationService);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) return of(null);
  return service.getByRequestNumber(requestNumber).pipe(
    map((data) => ({ informative: data })),
    catchError(() => of(null))
  );
};
