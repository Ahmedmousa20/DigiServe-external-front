import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { SeminarModificationService } from '@core/services/features/summit/seminar-modification.service';

export const SeminarModificationResolver: ResolveFn<any> = (route) => {
  const seminarModificationService = inject(SeminarModificationService);
  const requestNumber = route.paramMap.get('requestNumber');
  return seminarModificationService.getSeminarModificationDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
