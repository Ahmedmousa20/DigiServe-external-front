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
import { Consumptive } from '@shared/models/features/exhibition/consumptive/consumptive';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
// import DraftModel from wherever you have it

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

export const  ConsumptiveResolver: ResolveFn<
  {
    consumptive: Consumptive | null; // if getInfoById returns single item, change this type
    draft: any | null;                 // replace `any` with your Draft model type
    targetGroup: LookupTypeModel[];
    participatingEntities: LookupTypeModel[];
    payment: LookupTypeModel[];
    region: LookupTypeModel[];
    levelMediaCoverage: LookupTypeModel[];
    copyConsumptive: Consumptive | null;
    consumptiveSettings: SystemSettings[];
    ecnomicSection : any[],
    country: LookupTypeModel[]
    city: LookupTypeModel[]
    updateConsumptiveModification: Consumptive | null;
    consumptiveAttendanceType: LookupTypeModel[]
    productTypes : LookupTypeModel[]
        paymentFees : ServiceFees

  } | null
> = (route) => {
  const consumptiveService = inject(ConsumptiveService);
  const lookupService = inject(RegionService);
  const systemSettingsService = inject(SystemSettingsService);
  const ecnomicSectionService = inject(EconomicSectionService);
  const consumptiveId = getParam(route, 'consumptiveId');
  const requestNumber = getParam(route, 'requestNumber');
  const requestNumberCopy = getParam(route, 'requestNumberCopy');
  const updateConsumptiveModificationRequestNumber = getParam(route, 'updateConsumptiveModificationRequestNumber');

  return forkJoin({
    consumptive: consumptiveId
      ? consumptiveService.getConsumptiveByRequestNumber(consumptiveId).pipe(catchError(() => of(null)))
      : of(null),

     draft: requestNumber
      ? consumptiveService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
       copyConsumptive: requestNumberCopy
      ? consumptiveService.getConsumptiveByRequestNumber(requestNumberCopy).pipe(catchError(() => of(null)))
      : of(null),
      updateConsumptiveModification: updateConsumptiveModificationRequestNumber
      ? consumptiveService.getConsumptiveModificationByRequestNumber(updateConsumptiveModificationRequestNumber).pipe(catchError(() => of(null)))
      : of(null),
    targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.TARGET_GROUP_FOR_EXHIBTION),
    participatingEntities: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES_FOR_EXHIBTION),
    productTypes : lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PRODUCT_TYPE),
    payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
    region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
    consumptiveAttendanceType: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CONSUMPTIVE_ATTENDENCE_TYPES),
    consumptiveSettings: systemSettingsService.getSystemSettingsByTypeId(SERVICE_TYPE_ENUM.CONSUMPTIVE),
    ecnomicSection : ecnomicSectionService.getAll(),
    country: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY),
    city: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY),
    paymentFees : systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.CONSUMPTIVE)

  }).pipe(catchError(() => of(null)));
};
