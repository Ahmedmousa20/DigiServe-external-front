import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { VisaService } from '@core/services/features/visa/visa-service';

export const VisaDetailsResolver: ResolveFn<any> = (route) => {
  const visaService = inject(VisaService);

  const requestNumber = route.paramMap.get('requestNumber');
  const serviceIdParam = route.paramMap.get('serviceId');

  if (!requestNumber || !serviceIdParam) {
    return of(null);
  }

  const serviceId = Number(serviceIdParam);

  if (Number.isNaN(serviceId)) {
    return of(null);
  }

  return visaService
    .getVisaDetailsByRequestNumber(requestNumber, serviceId)
    .pipe(catchError(() => of(null)));
};
