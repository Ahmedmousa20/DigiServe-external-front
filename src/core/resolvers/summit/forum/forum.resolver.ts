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
import { ForumService } from '@core/services/features/summit/forum-service';
import { ForumResolverData } from '@core/Interfaces/resolver-data/forum-resolver-interface';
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

export const ForumResolver: ResolveFn<ForumResolverData | null>
  = (route) => {
    const forumService = inject(ForumService);
    const lookupService = inject(RegionService);
    const systemSettingsService = inject(SystemSettingsService);
    const ecnomicSectionService = inject(EconomicSectionService);
    const ForumId = getParam(route, 'forumId');
    const requestNumber = getParam(route, 'requestNumber');
    const requestNumberCopy = getParam(route, 'requestNumberCopy');
    const updateForumModificationRequestNumber = getParam(
      route,
      'updateForumModificationRequestNumber'
    );

    return forkJoin({
      summitMainData: ForumId
        ? forumService
          .getForumByRequestNumber(ForumId)
          .pipe(catchError(() => of(null)))
        : of(null),

      draft: requestNumber
        ? forumService.getDraft(requestNumber).pipe(catchError(() => of(null)))
        : of(null),
      copyForum: requestNumberCopy
        ? forumService
          .getForumByRequestNumber(requestNumberCopy)
          .pipe(catchError(() => of(null)))
        : of(null),
      updateSummitModification: updateForumModificationRequestNumber
        ? forumService
          .getForumModificationByRequestNumber(updateForumModificationRequestNumber)
          .pipe(catchError(() => of(null)))
        : of(null),
      targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.TARGET_GROUP_FOR_EXHIBTION),
      participatingEntities: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES_FOR_EXHIBTION),
      payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
      region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
      levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
      forumSettings: systemSettingsService.getSystemSettingsByTypeId(
        SERVICE_TYPE_ENUM.FORUM
      ),
      ecnomicSection: ecnomicSectionService.getAll(),
      country: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY),
      city: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY),
      paymentFees: systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.FORUM)
    }).pipe(catchError(() => of(null)));
  };
