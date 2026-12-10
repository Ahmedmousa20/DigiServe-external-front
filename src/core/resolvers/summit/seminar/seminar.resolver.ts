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
import { Seminar } from '@shared/models/features/summit/seminar/seminar';
import { SeminarService } from '@core/services/features/summit/seminar.service';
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

export const SeminarResolver: ResolveFn<
  {
    summitMainData: Seminar | null; // if getInfoById returns single item, change this type
    draft: any | null; // replace `any` with your Draft model type
    targetGroup: LookupTypeModel[];
    participatingEntities: LookupTypeModel[];
    payment: LookupTypeModel[];
    region: LookupTypeModel[];
    levelMediaCoverage: LookupTypeModel[];
    copySeminar: Seminar | null;
    seminarSettings: SystemSettings[];
    ecnomicSection: any[];
    country: LookupTypeModel[];
    city: LookupTypeModel[];
    updateSummitModification: Seminar | null;
    paymentFees: ServiceFees;
  } | null
> = (route) => {
  const seminarService = inject(SeminarService);
  const lookupService = inject(RegionService);
  const systemSettingsService = inject(SystemSettingsService);
  const ecnomicSectionService = inject(EconomicSectionService);
  const seminarId = getParam(route, 'seminarId');
  const requestNumber = getParam(route, 'requestNumber');
  const requestNumberCopy = getParam(route, 'requestNumberCopy');
  const updateSeminarModificationRequestNumber = getParam(
    route,
    'updateSeminarModificationRequestNumber'
  );

  return forkJoin({
    summitMainData: seminarId
      ? seminarService
          .getSeminarByRequestNumber(seminarId)
          .pipe(catchError(() => of(null)))
      : of(null),

    draft: requestNumber
      ? seminarService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
    copySeminar: requestNumberCopy
      ? seminarService
          .getSeminarByRequestNumber(requestNumberCopy)
          .pipe(catchError(() => of(null)))
      : of(null),
    updateSummitModification: updateSeminarModificationRequestNumber
      ? seminarService
          .getSeminarModificationByRequestNumber(
            updateSeminarModificationRequestNumber
          )
          .pipe(catchError(() => of(null)))
      : of(null),
    targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.TARGET_GROUP),
    participatingEntities: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES),
    payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
    region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
    seminarSettings: systemSettingsService.getSystemSettingsByTypeId(
      SERVICE_TYPE_ENUM.SEMINAR
    ),
    ecnomicSection: ecnomicSectionService.getAll(),
    country: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY),
    city: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY),
    paymentFees: systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.SEMINAR)
  }).pipe(catchError(() => of(null)));
};
