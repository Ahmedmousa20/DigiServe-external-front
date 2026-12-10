import { dateToTimeOnlyString, timeOnlyToDate } from '@core/utils/general-helper';
import { LecturelicenseType } from '@shared/models/features/Lecture/forms';
import { extractTimeString, parseTimeStringToDate } from '@shared/utils/date-converter.util';
import { ModelInterceptorContract } from 'cast-response';

export class LectureLicenseTypeInterceptor implements ModelInterceptorContract<LecturelicenseType> {
  send(model: any): any {
    // Convert Date objects back to time strings for API using helper function
    model.issueAppointment = dateToTimeOnlyString(model.issueAppointment) || model.issueAppointment;
    model.dueAppointment = dateToTimeOnlyString(model.dueAppointment) || model.dueAppointment;

    return model;
  }

  receive(model: any): LecturelicenseType {
    const licType = new LecturelicenseType();

    // Copy all properties
    Object.assign(licType, model);
    // Convert date strings to Date objects
    if (model.lectureDate) {
      // Handle both string and Date objects
      if (typeof model.lectureDate === 'string') {
        licType.lectureDate = new Date(model.lectureDate);
      } else if (model.LectureDate instanceof Date) {
        licType.lectureDate = model.lectureDate;
      }
    }
    console.log('model  ',model);

    if (model.issueAppointment) {
      if (typeof model.issueAppointment === 'string') {
        const parsedDate = timeOnlyToDate(model.issueAppointment);
        if (parsedDate) {
          licType.issueAppointment = parsedDate;
        }
      } else {
        licType.issueAppointment = new Date(model.issueAppointment);
      }
    }

    if (model.dueAppointment) {
      if (typeof model.dueAppointment === 'string') {
        const parsedDate = timeOnlyToDate(model.dueAppointment);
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
