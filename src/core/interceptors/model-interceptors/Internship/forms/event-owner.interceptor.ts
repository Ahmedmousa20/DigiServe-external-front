import { EventOwner } from '@shared/models/features/internship/forms/event-owner';
import { ModelInterceptorContract } from 'cast-response';

export class eventOwnerInterceptor implements ModelInterceptorContract<EventOwner> {
  send(model: any): any {
    return model;
  }

  receive(model: any): EventOwner {
    const eventOwner = new EventOwner();
    Object.assign(eventOwner, model);
    return eventOwner;
  }
}
