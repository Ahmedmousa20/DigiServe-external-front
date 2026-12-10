import { LectureEventVenue } from '@shared/models/features/Lecture/forms';
import { EventVenue } from '@shared/models/features/workshop/forms/event-venue';
import { ModelInterceptorContract } from 'cast-response';

export class LectureEventVenueInterceptor implements ModelInterceptorContract<LectureEventVenue> {
  send(model: any): any {
    return model;
  }

  receive(model: any): LectureEventVenue {
    const eventVenue = new LectureEventVenue();
    Object.assign(eventVenue, model);
    return eventVenue;
  }
}
