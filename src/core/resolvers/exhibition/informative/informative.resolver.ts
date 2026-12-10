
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

export const InformativeResolver: ResolveFn<
  {
    informative: Informative | null; // if getInfoById returns single item, change this type
    draft: any | null;                 // replace `any` with your Draft model type
    targetGroup: LookupTypeModel[];
    payment: LookupTypeModel[];
    region: LookupTypeModel[];
    levelMediaCoverage: LookupTypeModel[];
    copyInformative: Informative | null;
    informativeSettings: SystemSettings[];
  updateInformativeModification: Informative | null;
  paymentFees: ServiceFees;

  } | null
> = (route) => {
  const informativeService = inject(InformativeService);
  const lookupService = inject(RegionService);
  const systemSettingsService = inject(SystemSettingsService);
  const informativeId = getParam(route, 'informativeId');
  const requestNumber = getParam(route, 'requestNumber');
  const requestNumberCopy = getParam(route, 'requestNumberCopy');
  const updateInformativeModificationRequestNumber = getParam(route, 'updateInformativeModificationRequestNumber');

  return forkJoin({
    informative: informativeId
      ? informativeService.getInfoByRequestNumber(informativeId).pipe(catchError(() => of(null)))
      : of(null),

     draft: requestNumber
      ? informativeService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
       copyInformative: requestNumberCopy
      ? informativeService.getInfoByRequestNumber(requestNumberCopy).pipe(catchError(() => of(null)))
      : of(null),
          updateInformativeModification: updateInformativeModificationRequestNumber
      ? informativeService.getInformativeModificationByRequestNumber(updateInformativeModificationRequestNumber).pipe(catchError(() => of(null)))
      : of(null),
    targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.TARGET_GROUP_FOR_EXHIBTION),
    payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
    region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
    informativeSettings: systemSettingsService.getSystemSettingsByTypeId(SERVICE_TYPE_ENUM.INFORMATIVE),
    paymentFees : systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.INFORMATIVE)
  }).pipe(catchError(() => of(null)));
};
