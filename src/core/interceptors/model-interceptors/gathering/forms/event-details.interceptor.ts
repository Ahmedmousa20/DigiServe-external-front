import { eventDetails } from '@shared/models/features/gathering/forms/event-details';
import { ModelInterceptorContract } from 'cast-response';
import { extractTimeString, parseTimeStringToDate } from '@shared/utils/date-converter.util';

export class eventDetailsInterceptor implements ModelInterceptorContract<eventDetails> {
  send(model: any): any {
    const sendModel = { ...model };

    return sendModel;
  }

  receive(model: any): eventDetails {
    const eDetails = new eventDetails();

    // Copy all properties
    Object.assign(eDetails, model);

    return eDetails;
  }
}
