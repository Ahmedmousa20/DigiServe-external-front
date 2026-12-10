import { Consumptive } from '@/models/features/exhibition/consumptive/consumptive';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { ConsumptivePreview } from '@shared/models/features/exhibition/consumptive/consumptive-preview';

export const consumptiveDetailsResolver: ResolveFn<ConsumptivePreview> = (route) => {
  const consumptiveService = inject(ConsumptiveService);
  const requestNumber = route.paramMap.get('requestNumber');
  return consumptiveService.getConsumptiveDetailsByRequestNumber(requestNumber?.toString() ?? '');
};
