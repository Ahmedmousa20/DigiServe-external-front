import { Commercial } from '@/models/features/exhibition/commercial/commercial';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';

export const commercialDetailsResolver: ResolveFn<CommercialPreview> = (route) => {
  const commercialService = inject(CommercialService);
  const requestNumber = route.paramMap.get('requestNumber');
  return commercialService.getCommercialDetailsByRequestNumber(requestNumber?.toString() ?? '');
};
