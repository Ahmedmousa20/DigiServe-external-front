import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { AccompanyingConsumptiveService } from '@core/services/features/summit/accompanying-consumptive.service';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';

export const AccompanyingConsumptiveDetailsResolver: ResolveFn<SummitPreview> = (route) => {
  const ConsumptiveService = inject(AccompanyingConsumptiveService);
  const requestNumber = route.paramMap.get('requestNumber');
  return ConsumptiveService.getAccompanyingConsumptiveDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
