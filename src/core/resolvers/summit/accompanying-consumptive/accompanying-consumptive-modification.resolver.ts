import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { AccompanyingConsumptiveModificationService } from '@core/services/features/summit/accompanying-consumptive-modification-service';


export const AccompanyingConsumptiveModificationResolver: ResolveFn<any> = (route) => {
  const accompanyingConsumptiveModificationService = inject(
    AccompanyingConsumptiveModificationService
  );
  const requestNumber = route.paramMap.get('requestNumber');
  return accompanyingConsumptiveModificationService.getConsumptiveModificationDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
