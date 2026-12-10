import { WorkshopService } from '@core/services/workshop/workshop.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const workshopPreviewResolver: ResolveFn<any> = (route) => {
  const workshopService = inject(WorkshopService);

  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) {
    throw new Error('RequestNumber is required');
  }

  return workshopService.getWorkshopPreview(requestNumber);
};
