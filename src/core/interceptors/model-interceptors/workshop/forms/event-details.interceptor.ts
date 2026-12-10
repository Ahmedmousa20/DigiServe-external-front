import { eventDetails } from '@shared/models/features/workshop/forms/event-details';
import { ModelInterceptorContract } from 'cast-response';

export class eventDetailsInterceptor implements ModelInterceptorContract<eventDetails> {
  send(model: any): any {
    // No time field processing needed anymore
    return model;
  }

  receive(model: any): eventDetails {
    const eDetails = new eventDetails();
    
    // Copy all properties
    Object.assign(eDetails, model);
    
    // No time field processing needed anymore - moved to licenseType
    
    return eDetails;
  }
}
