import { eventDetails } from '@shared/models/features/internship/forms/event-details';
import { ModelInterceptorContract } from 'cast-response';
import { extractTimeString, parseTimeStringToDate } from '@shared/utils/date-converter.util';

export class eventDetailsInterceptor implements ModelInterceptorContract<eventDetails> {
  send(model: any): any {
    const sendModel = { ...model };

    // Convert Date objects back to time strings for API using helper function

    // if (typeof sendModel.issueAppointment === 'string') {
    //   const parsed = new Date(sendModel.issueAppointment);
    //   if (!isNaN(parsed.getTime())) {
    //     sendModel.issueAppointment = parsed;
    //   }
    // }
    // sendModel.issueAppointment = extractTimeString(sendModel.issueAppointment) || sendModel.issueAppointment;

    // if (typeof sendModel.dueAppointment === 'string') {
    //   const parsed = new Date(sendModel.dueAppointment);
    //   if (!isNaN(parsed.getTime())) {
    //     sendModel.dueAppointment = parsed;
    //   }
    // }
    // sendModel.dueAppointment = extractTimeString(sendModel.dueAppointment) || sendModel.dueAppointment;

    return sendModel;
  }

  receive(model: any): eventDetails {
    const eDetails = new eventDetails();

    // Copy all properties
    Object.assign(eDetails, model);

    // Convert time strings to Date objects for time-only fields using helper function
    // if (model.issueAppointment) {
    //   if (typeof model.issueAppointment === 'string') {
    //     const parsedDate = parseTimeStringToDate(model.issueAppointment);
    //     if (parsedDate) {
    //       eDetails.issueAppointment = parsedDate;
    //     }
    //   } else {
    //     eDetails.issueAppointment = new Date(model.issueAppointment);
    //   }
    // }

    // if (model.dueAppointment) {
    //   if (typeof model.dueAppointment === 'string') {
    //     const parsedDate = parseTimeStringToDate(model.dueAppointment);
    //     if (parsedDate) {
    //       eDetails.dueAppointment = parsedDate;
    //     }
    //   } else {
    //     eDetails.dueAppointment = new Date(model.dueAppointment);
    //   }
    // }

    return eDetails;
  }
}
