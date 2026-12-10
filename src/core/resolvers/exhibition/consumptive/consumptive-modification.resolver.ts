
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ConsumptiveModificationService } from '@core/services/features/exhibition/consumptive-modification-service';

export const ConsumptiveModificationResolver: ResolveFn<any> = (route) => {
  const consumptiveModificationService = inject(ConsumptiveModificationService);
  const requestNumber = route.paramMap.get('requestNumber');
  return consumptiveModificationService.getConsumptiveModificationDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
