import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { InternshipService } from '@core/services/internship/internship.service';

export const InternshipPreviewResolver: ResolveFn<any> = (route) => {
  const internshipService = inject(InternshipService);

  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) {
    throw new Error('RequestNumber is required');
  }

  return internshipService.getInternshipPreview(requestNumber);
};
