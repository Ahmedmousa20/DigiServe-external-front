import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { RegionService } from '@core/services/lookups/region.service';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { catchError, of } from 'rxjs';

export const RegisterSpeakerCountryCodesResolver: ResolveFn<LookupTypeModel[]> = (route: ActivatedRouteSnapshot) => {
  const lookupService = inject(RegionService);
  return lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY_CODE)
    .pipe(
      catchError(() => of([]))
    )
};
