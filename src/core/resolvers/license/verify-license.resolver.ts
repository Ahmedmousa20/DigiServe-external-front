
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';

import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Lecture } from '@shared/models/features/Lecture/Lecture';
import { LectureService } from '@core/services/Lecture/lecture.service';
import { LectureEventDetails, LectureEventOwner, LectureEventVenue, LecturelicenseType, LectureOrderSummary, LectureServiceAttachment } from '@shared/models/features/Lecture/forms';
import { Speaker } from '@shared/models/features/Lecture/forms/speaker';
import { ApplicantInboxRequestService } from '@core/services/services/applicantInboxRequest.service';

export const verifyLicenseResolver: ResolveFn<any> = (route) => {
  const service = inject(ApplicantInboxRequestService);
  const licenseNumber = route.paramMap.get('licenseNumber');

  return service.verifyLicense(licenseNumber!);
};

