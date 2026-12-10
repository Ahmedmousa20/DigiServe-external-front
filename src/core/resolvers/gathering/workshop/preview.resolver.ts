import { GatheringService } from '@/services/gathering/gathering.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const gatheringPreviewResolver: ResolveFn<any> = (route) => {
  const gatheringService = inject(GatheringService);

  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) {
    throw new Error('RequestNumber is required');
  }

  return gatheringService.getGatheringPreview(requestNumber);
};
