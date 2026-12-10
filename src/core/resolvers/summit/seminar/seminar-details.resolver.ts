import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { AccompanyingConsumptiveService } from '@core/services/features/summit/accompanying-consumptive.service';
import { SeminarService } from '@core/services/features/summit/seminar.service';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';

export const SeminarDetailsResolver: ResolveFn<SummitPreview> = (route) => {
  const seminarService = inject(SeminarService);
  const requestNumber = route.paramMap.get('requestNumber');
  return seminarService.getSeminarDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
