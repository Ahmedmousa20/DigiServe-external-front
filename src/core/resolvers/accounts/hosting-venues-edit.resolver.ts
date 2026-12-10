import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { HostingVenueService } from '@core/services/auth/hosting-venue.service';

/**
 * Resolves an existing capabilities headquarter (hosting venue) account for edit mode
 * using the LinkedAccount.RequestNumber in the route, alongside the city lookup the
 * stepper needs. The account is exposed under `list.informative` (the shape the stepper reads).
 */
export const hostingVenuesEditResolver: ResolveFn<{
  city: any;
  informative: any;
} | null> = (route: ActivatedRouteSnapshot) => {
  const regionService = inject(RegionService);
  const hostingVenueService = inject(HostingVenueService);
  const requestNumber = route.paramMap.get('requestNumber');

  return forkJoin({
    // Cities are sub-lookups of REGION lookups (SubLookup id-space), so the saved
    // fkCityId matches what the event-location step filters venues by.
    city: regionService
      .getSubLookupByLookupTypeId(LOOKUP_TYPE_ENUM.REGION)
      .pipe(catchError(() => of([]))),
    informative: requestNumber
      ? hostingVenueService.getByRequestNumber(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
  }).pipe(catchError(() => of(null)));
};
