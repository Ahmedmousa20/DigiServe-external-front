import { licenseType } from '@shared/models/features/workshop/forms/license-type';
import { ModelInterceptorContract } from 'cast-response';
import { extractTimeString, parseTimeStringToDate } from '@shared/utils/date-converter.util';
import { formatDateToUtcMidnightISO, parseServerDateAsLocalDateOnly } from '@core/utils/general-helper';

export class licenseTypeInterceptor implements ModelInterceptorContract<licenseType> {
  send(model: any): any {
    const sendModel = { ...model };
    
    // Convert Date objects to proper ISO strings for date fields
    if (sendModel.issueDateGregorian instanceof Date) {
      sendModel.issueDateGregorian = formatDateToUtcMidnightISO(sendModel.issueDateGregorian);
    }
    
    if (sendModel.dueDateGregorian instanceof Date) {
      sendModel.dueDateGregorian = formatDateToUtcMidnightISO(sendModel.dueDateGregorian);
    }
    
    // Convert Date objects back to time strings for API using helper function
    sendModel.issueAppointment = extractTimeString(sendModel.issueAppointment) || sendModel.issueAppointment;
    sendModel.dueAppointment = extractTimeString(sendModel.dueAppointment) || sendModel.dueAppointment;
    
    return sendModel;
  }

  receive(model: any): licenseType {
    const licType = new licenseType();
    
    // Copy all properties
    Object.assign(licType, model);
    
    // Convert date strings to Date objects
    if (model.issueDateGregorian) {
      // Handle both string and Date objects
      if (typeof model.issueDateGregorian === 'string') {
        const parsedDate = parseServerDateAsLocalDateOnly(model.issueDateGregorian);
        if (parsedDate) {
          licType.issueDateGregorian = parsedDate;
        }
      } else if (model.issueDateGregorian instanceof Date) {
        licType.issueDateGregorian = model.issueDateGregorian;
      }
    }
    
    if (model.dueDateGregorian) {
      // Handle both string and Date objects
      if (typeof model.dueDateGregorian === 'string') {
        const parsedDate = parseServerDateAsLocalDateOnly(model.dueDateGregorian);
        if (parsedDate) {
          licType.dueDateGregorian = parsedDate;
        }
      } else if (model.dueDateGregorian instanceof Date) {
        licType.dueDateGregorian = model.dueDateGregorian;
      }
    }
    
    // Convert time strings to Date objects for time-only fields using helper function
    if (model.issueAppointment) {
      if (typeof model.issueAppointment === 'string') {
        const parsedDate = parseTimeStringToDate(model.issueAppointment);
        if (parsedDate) {
          licType.issueAppointment = parsedDate;
        }
      } else {
        licType.issueAppointment = new Date(model.issueAppointment);
      }
    }
    
    if (model.dueAppointment) {
      if (typeof model.dueAppointment === 'string') {
        const parsedDate = parseTimeStringToDate(model.dueAppointment);
        if (parsedDate) {
          licType.dueAppointment = parsedDate;
        }
      } else {
        licType.dueAppointment = new Date(model.dueAppointment);
      }
    }
    
    return licType;
  }
}
