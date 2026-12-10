import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';

import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { SYSTEM_SETTING_ENUM_TYPE_ID } from '@core/enums/system-setting-enum';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { ConferenceService } from '@core/services/conference/conference-service';
import { Conference } from '@shared/models/features/summit/conference/conference';
import { ConferenceResolverData } from '@core/Interfaces/resolver-data/conference-resolver-interface';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';


function getParam(route: any, key: string): string | null {
  while (route) {
    // ActivatedRouteSnapshot => route.paramMap
    if (route.paramMap?.get) {
      const v = route.paramMap.get(key);
      if (v) return v;
    }

    // Sometimes you might get route.params directly
    if (route.params?.[key]) return route.params[key];

    route = route.parent;
  }
  return null;
}

export const conferenceResolver: ResolveFn<ConferenceResolverData | null>
 = (route) => {
  const conferenceService = inject(ConferenceService);
  const lookupService = inject(RegionService);
  const systemSettingsService = inject(SystemSettingsService);
  const ecnomicSectionService = inject(EconomicSectionService);
  const ConferenceId = getParam(route, 'conferenceId');
  const requestNumber = getParam(route, 'requestNumber');
  const requestNumberCopy = getParam(route, 'requestNumberCopy');
  const updateConferenceModificationRequestNumber = getParam(
    route,
    'updateConferenceModificationRequestNumber'
  );

  return forkJoin({
    summitMainData: ConferenceId
      ? conferenceService
          .getConferenceByRequestNumber(ConferenceId)
          .pipe(catchError(() => of(null)))
      : of(null),

    draft: requestNumber
      ? conferenceService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
    copyConference: requestNumberCopy
      ? conferenceService
          .getConferenceByRequestNumber(requestNumberCopy)
          .pipe(catchError(() => of(null)))
      : of(null),
    updateSummitModification: updateConferenceModificationRequestNumber
      ? conferenceService
          .getConferenceModificationByRequestNumber(updateConferenceModificationRequestNumber)
          .pipe(catchError(() => of(null)))
      : of(null),
    targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.TARGET_GROUP),
    participatingEntities: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES),
    payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
    region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
    conferenceSettings: systemSettingsService.getSystemSettingsByTypeId(
      SERVICE_TYPE_ENUM.CONFERENCE
    ),
    ecnomicSection: ecnomicSectionService.getAll(),
    country: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY),
    city: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY),
    paymentFees: systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.CONFERENCE)
  }).pipe(catchError(() => of(null)));
};
