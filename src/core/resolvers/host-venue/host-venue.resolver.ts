import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';

import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { SYSTEM_SETTING_ENUM_TYPE_ID } from '@core/enums/system-setting-enum';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';


export const HostVenueResolver: ResolveFn<
  {
    city: LookupTypeModel[]
  } | null
> = (route) => {
  const lookupService = inject(RegionService);
  return forkJoin({
    // Cities are sub-lookups of REGION lookups. The venue's fkCityId must live in the
    // SubLookup id-space so it matches the city the event-location step filters on.
    city: lookupService
      .getSubLookupByLookupTypeId(LOOKUP_TYPE_ENUM.REGION)
      .pipe(catchError(() => of([]))),
  }).pipe(catchError(() => of(null)));
};
