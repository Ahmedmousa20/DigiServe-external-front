import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ConferenceService } from '@core/services/conference/conference-service';
import { ConferencePreview } from '@shared/models/features/summit/conference/conference-preview';

export const conferenceDetailsResolver: ResolveFn<ConferencePreview> = (route) => {
  const conferenceService = inject(ConferenceService);
  const requestNumber = route.paramMap.get('requestNumber');
  return conferenceService.getConferenceDetailsByRequestNumber(requestNumber?.toString() ?? '');
};
