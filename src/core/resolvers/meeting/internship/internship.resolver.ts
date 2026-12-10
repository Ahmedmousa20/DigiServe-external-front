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
import { Internship } from '@shared/models/features/meeting/internship/internship';
import { InternshipService } from '@core/services/features/meeting/internship.service';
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

export const InternshipResolver: ResolveFn<
  {
    meetingMainData: Internship | null;
    draft: any | null;
    targetGroup: LookupTypeModel[];
    payment: LookupTypeModel[];
    region: LookupTypeModel[];
    levelMediaCoverage: LookupTypeModel[];
    copyInternship: Internship | null;
    internshipSettings: SystemSettings[];
    ecnomicSection : any[],
    country: LookupTypeModel[]
    city: LookupTypeModel[],
    audienceTypes : any,
    internshipTypes : LookupTypeModel[],
    updateMeetingModification: Internship | null;
    paymentFees : ServiceFees

  } | null
> = (route) => {
  const internshipService = inject(InternshipService);
  const lookupService = inject(RegionService);
  const systemSettingsService = inject(SystemSettingsService);
  const ecnomicSectionService = inject(EconomicSectionService);
  const internshipId = getParam(route, 'internshipId');
  const requestNumber = getParam(route, 'requestNumber');
  const requestNumberCopy = getParam(route, 'requestNumberCopy');
  const updateInternshipModificationRequestNumber = getParam(route, 'updateInternshipModificationRequestNumber');

  return forkJoin({
    meetingMainData: internshipId
      ? internshipService.getInternshipByRequestNumber(internshipId).pipe(catchError(() => of(null)))
      : of(null),

     draft: requestNumber
      ? internshipService.getDraft(requestNumber).pipe(catchError(() => of(null)))
      : of(null),
       copyInternship: requestNumberCopy
      ? internshipService.getInternshipByRequestNumber(requestNumberCopy).pipe(catchError(() => of(null)))
      : of(null),
      updateMeetingModification: updateInternshipModificationRequestNumber
      ? internshipService.getInternshipModificationByRequestNumber(updateInternshipModificationRequestNumber).pipe(catchError(() => of(null)))
      : of(null),
    targetGroup: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES),
    payment: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PAYMENT),
    region: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    levelMediaCoverage: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL),
    internshipSettings: systemSettingsService.getSystemSettingsByTypeId(SERVICE_TYPE_ENUM.INTERNSHIP),
    ecnomicSection : ecnomicSectionService.getAll(),
    country: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.COUNTRY),
    city: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY),
    audienceTypes : lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.AUDIENCE_TYPE),
    internshipTypes : lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.INTERNSHIP_TYPE),
   paymentFees : systemSettingsService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.INTERNSHIP)

  }).pipe(catchError(() => of(null)));
};
