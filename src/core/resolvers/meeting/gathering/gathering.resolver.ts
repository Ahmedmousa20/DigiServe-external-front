import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { ServiceFees, SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { SYSTEM_SETTING_ENUM_TYPE_ID } from '@core/enums/system-setting-enum';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { Gathering } from '@shared/models/features/meeting/gathering/gathering';
import { GatheringService } from '@core/services/features/meeting/gathering';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
function getParam(route: any, key: string): string | null {
  while (route) {
    if (route.paramMap?.get) {
      const v = route.paramMap.get(key);
      if (v) return v;
    }
    if (route.params?.[key]) return route.params[key];

    route = route.parent;
  }
  return null;
}

export const GatheringResolver: ResolveFn<
  {
    meetingMainData: Gathering | null;
    draft: any | null;
    targetGroup: LookupTypeModel[];
    payment: LookupTypeModel[];
    region: LookupTypeModel[];
    levelMediaCoverage: LookupTypeModel[];
    copyGathering: Gathering | null;
    gatheringSettings: SystemSettings[];
    ecnomicSection : any[],
    country: LookupTypeModel[]
    city: LookupTypeModel[],
    audienceTypes : any
    updateMeetingModification: Gathering | null;
    paymentFees : ServiceFees
  } | null
> = (route) => {
  const gatheringService = inject(GatheringService);
  const lookupService = inject(RegionService);
  const systemSettingsService = inject(SystemSettingsService);
  const ecnomicSectionService = inject(EconomicSectionService);
  const gatheringId = getParam(route, 'gatheringId');
  const requestNumber = getParam(route, 'requestNumber');
  const requestNumberCopy = getParam(route, 'requestNumberCopy');
  const updateGatheringModificationRequestNumber = getParam(route, 'updateGatheringModificationRequestNumber');

  return forkJoin({
    meetingMainData: gatheringId
      ? gatheringService.getGatheringByRequestNumber(gatheringId).pipe(catchError(() => of(null)))
      : of(null),

     draft: requestNumber
      ? gatheringService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
       copyGathering: requestNumberCopy
      ? gatheringService.getGatheringByRequestNumber(requestNumberCopy).pipe(catchError(() => of(null)))
      : of(null),
      updateMeetingModification: updateGatheringModificationRequestNumber
      ? gatheringService.getGatheringModificationByRequestNumber(updateGatheringModificationRequestNumber).pipe(catchError(() => of(null)))
      : of(null),
    targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES),
    payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
    region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
    gatheringSettings: systemSettingsService.getSystemSettingsByTypeId(SERVICE_TYPE_ENUM.GATHERING),
    ecnomicSection : ecnomicSectionService.getAll(),
    country: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY),
    city: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY),
    audienceTypes : lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.AUDIENCE_TYPE),
    paymentFees : systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.GATHERING)

  }).pipe(catchError(() => of(null)));
};
