import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { CommercialModificationService } from '@core/services/features/exhibition/commercial-modification-service';
import { AccompanyingCommercialModificationService } from '@core/services/features/summit/accompanying-commercial-modification-service';

export const AccompanyingCommercialModificationResolver: ResolveFn<any> = (route) => {
  debugger;
  const accompanyingCommercialModificationService = inject(
    AccompanyingCommercialModificationService
  );
  const requestNumber = route.paramMap.get('requestNumber');
  return accompanyingCommercialModificationService.getCommercialModificationDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
