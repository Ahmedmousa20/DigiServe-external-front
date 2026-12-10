import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ProfessionalScientificHealthAssociationService } from '@core/services/auth/professional-scientific.service';
import { ProfessionalScientificHealthAssociation } from '@shared/models/auth/professional-scientific-health-association/professional-scientific-health-association';

/**
 * Resolves an existing professional/scientific/health association account for edit mode
 * using the LinkedAccount.RequestNumber (human-facing request number) in the route. The
 * resolved value is exposed under `list.informative` to match the shape the stepper already reads.
 */
export const professionalScientificEditResolver: ResolveFn<{
  informative: ProfessionalScientificHealthAssociation;
} | null> = (route: ActivatedRouteSnapshot) => {
  const service = inject(ProfessionalScientificHealthAssociationService);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) return of(null);
  return service.getByRequestNumber(requestNumber).pipe(
    map((data) => ({ informative: data })),
    catchError(() => of(null))
  );
};
