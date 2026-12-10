import { EventVenue } from '@shared/models/features/internship/forms/event-venue';
import { ModelInterceptorContract } from 'cast-response';

export class eventVenueInterceptor implements ModelInterceptorContract<EventVenue> {
  send(model: any): any {
    return model;
  }

  receive(model: any): EventVenue {
    const eventVenue = new EventVenue();
    Object.assign(eventVenue, model);
    return eventVenue;
  }
}
