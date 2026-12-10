
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { CommercialModificationService } from '@core/services/features/exhibition/commercial-modification-service';

export const CommercialModificationResolver: ResolveFn<any> = (route) => {
  debugger
  const commercialModificationService = inject(CommercialModificationService);
  const requestNumber = route.paramMap.get('requestNumber');
  return commercialModificationService.getCommercialModificationDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
