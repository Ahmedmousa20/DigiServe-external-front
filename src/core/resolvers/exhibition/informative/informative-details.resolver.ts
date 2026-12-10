import { Consumptive } from '@/models/features/exhibition/consumptive/consumptive';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { ConsumptivePreview } from '@shared/models/features/exhibition/consumptive/consumptive-preview';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';

export const informativeDetailsResolver: ResolveFn<any> = (route) => {
  const informativeService = inject(InformativeService);
  const requestNumber = route.paramMap.get('requestNumber');
  return informativeService.getDetailsByRequestNumber(requestNumber?.toString() ?? '');
};
