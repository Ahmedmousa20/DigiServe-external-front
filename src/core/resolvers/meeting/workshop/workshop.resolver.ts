import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';

import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { ServiceFees, SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { SYSTEM_SETTING_ENUM_TYPE_ID } from '@core/enums/system-setting-enum';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { Workshop } from '@shared/models/features/meeting/workshop/workshop';
import { WorkshopService } from '@core/services/features/meeting/workshop.service';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';

export interface workshopResolverData {
  meetingMainData: Workshop | null;
  draft: any | null;
  targetGroup: LookupTypeModel[];
  payment: LookupTypeModel[];
  region: LookupTypeModel[];
  levelMediaCoverage: LookupTypeModel[];
  copyWorkshop: Workshop | null;
  workshopSettings: SystemSettings[];
  ecnomicSection: any[];
  country: LookupTypeModel[];
  city: LookupTypeModel[];
  updateWorkshopModification: Workshop | null;
}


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

export const WorkshopResolver: ResolveFn<
  {
    meetingMainData: Workshop | null; // if getInfoById returns single item, change this type
    draft: any | null;                 // replace `any` with your Draft model type
    targetGroup: LookupTypeModel[];
    payment: LookupTypeModel[];
    region: LookupTypeModel[];
    levelMediaCoverage: LookupTypeModel[];
    copyWorkshop: Workshop | null;
    workshopSettings: SystemSettings[];
    ecnomicSection : any[],
    country: LookupTypeModel[]
    city: LookupTypeModel[],
    audienceTypes : any
    updateMeetingModification: Workshop | null;
    paymentFees : ServiceFees
  } | null
> = (route) => {
  const workshopService = inject(WorkshopService);
  const lookupService = inject(RegionService);
  const systemSettingsService = inject(SystemSettingsService);
  const ecnomicSectionService = inject(EconomicSectionService);
  const workshopId = getParam(route, 'workshopId');
  const requestNumber = getParam(route, 'requestNumber');
  const requestNumberCopy = getParam(route, 'requestNumberCopy');
  const updateWorkshopModificationRequestNumber = getParam(route, 'updateWorkshopModificationRequestNumber');

  return forkJoin({
    meetingMainData: workshopId
      ? workshopService.getWorkshopByRequestNumber(workshopId).pipe(catchError(() => of(null)))
      : of(null),

     draft: requestNumber
      ? workshopService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
       copyWorkshop: requestNumberCopy
      ? workshopService.getWorkshopByRequestNumber(requestNumberCopy).pipe(catchError(() => of(null)))
      : of(null),
      updateMeetingModification: updateWorkshopModificationRequestNumber
      ? workshopService.getWorkshopModificationByRequestNumber(updateWorkshopModificationRequestNumber).pipe(catchError(() => of(null)))
      : of(null),
    targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES),
    payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
    region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
    workshopSettings: systemSettingsService.getSystemSettingsByTypeId(SERVICE_TYPE_ENUM.WORKSHOP),
    ecnomicSection : ecnomicSectionService.getAll(),
    country: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY),
    city: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY),
    audienceTypes : lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.AUDIENCE_TYPE),
    paymentFees : systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.WORKSHOP)
  }).pipe(catchError(() => of(null)));
};
