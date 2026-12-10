import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ConferenceService } from '@core/services/conference/conference-service';
import { ForumService } from '@core/services/features/summit/forum-service';
import { ConferencePreview } from '@shared/models/features/summit/conference/conference-preview';
import { ForumPreview } from '@shared/models/features/summit/forum/forum-preview';

export const ConferenceDetailsResolver: ResolveFn<ConferencePreview> = (route) => {
  const conferenceService = inject(ConferenceService);
  const requestNumber = route.paramMap.get('requestNumber');
  return conferenceService.getConferenceDetailsByRequestNumber(requestNumber?.toString() ?? '');
};
