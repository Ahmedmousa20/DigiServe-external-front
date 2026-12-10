import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ConferenceModificationService } from '@core/services/conference/conference-modification-service';
import { ForumModificationService } from '@core/services/features/summit/forum-modification-service';

export const ConferenceModificationResolver: ResolveFn<any> = (route) => {
  const conferenceModificationService = inject(ConferenceModificationService);
  const requestNumber = route.paramMap.get('updateConferenceModificationRequestNumber');
  return conferenceModificationService.getConferenceModificationDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
