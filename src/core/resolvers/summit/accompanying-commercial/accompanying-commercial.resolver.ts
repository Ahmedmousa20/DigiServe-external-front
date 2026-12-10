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
import { AccompanyingCommercial } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial';
import { AccompanyingCommercialService } from '@core/services/features/summit/accompanying-commercial.service';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
// import DraftModel from wherever you have it
export interface AccompanyingCommercialResolverData {
  summitMainData: AccompanyingCommercial | null;
  draft: any | null;
  targetGroup: LookupTypeModel[];
  payment: LookupTypeModel[];
  region: LookupTypeModel[];
  levelMediaCoverage: LookupTypeModel[];
  copyAccompanyingCommercial: AccompanyingCommercial | null;
  accompanyingCommercial: SystemSettings[];
  ecnomicSection: any[];
  country: LookupTypeModel[];
  city: LookupTypeModel[];
  updateSummitModification: AccompanyingCommercial | null;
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

export const AccompanyingCommercialResolver: ResolveFn<
  {
    summitMainData: AccompanyingCommercial | null; // if getInfoById returns single item, change this type
    draft: any | null; // replace `any` with your Draft model type
    targetGroup: LookupTypeModel[];
    participatingEntities: LookupTypeModel[];
    payment: LookupTypeModel[];
    region: LookupTypeModel[];
    levelMediaCoverage: LookupTypeModel[];
    copyAccompanyingCommercial: AccompanyingCommercial | null;
    accompanyingCommercialSettings: SystemSettings[];
    ecnomicSection: any[];
    country: LookupTypeModel[];
    city: LookupTypeModel[];
    updateSummitModification: AccompanyingCommercial | null;
    paymentFees: ServiceFees;
  } | null
> = (route) => {
  const accompanyingCommercialService = inject(AccompanyingCommercialService);
  const lookupService = inject(RegionService);
  const systemSettingsService = inject(SystemSettingsService);
  const ecnomicSectionService = inject(EconomicSectionService);
  const accompanyingCommercialId = getParam(route, 'accompanyingCommercialId');
  const requestNumber = getParam(route, 'requestNumber');
  const requestNumberCopy = getParam(route, 'requestNumberCopy');
  const updateAccompanyingCommercialModificationRequestNumber = getParam(
    route,
    'updateAccompanyingCommercialModificationRequestNumber'
  );

  return forkJoin({
    summitMainData: accompanyingCommercialId
      ? accompanyingCommercialService
          .getAccompanyingCommercialByRequestNumber(accompanyingCommercialId)
          .pipe(catchError(() => of(null)))
      : of(null),

    draft: requestNumber
      ? accompanyingCommercialService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
    copyAccompanyingCommercial: requestNumberCopy
      ? accompanyingCommercialService
          .getAccompanyingCommercialByRequestNumber(requestNumberCopy)
          .pipe(catchError(() => of(null)))
      : of(null),
    updateSummitModification: updateAccompanyingCommercialModificationRequestNumber
      ? accompanyingCommercialService
          .getAccompanyingCommercialModificationByRequestNumber(
            updateAccompanyingCommercialModificationRequestNumber
          )
          .pipe(catchError(() => of(null)))
      : of(null),
    targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.TARGET_GROUP_FOR_EXHIBTION),
    participatingEntities: lookupService.getLookupTypeId(
      LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES_FOR_EXHIBTION
    ),

    payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
    region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
    accompanyingCommercialSettings: systemSettingsService.getSystemSettingsByTypeId(
      SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL
    ),
    ecnomicSection: ecnomicSectionService.getAll(),
    country: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY),
    city: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY),
    paymentFees: systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL,true)
  }).pipe(catchError(() => of(null)));
};
