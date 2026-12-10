import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { eventDetailsInterceptor } from '@core/interceptors/model-interceptors/Internship/forms/event-details.interceptor';

const { send, receive } = new eventDetailsInterceptor();

@InterceptModel({ send, receive })
export class eventDetails {
  // meetingRequestDataModel
  declare nameEn: string;
  declare nameAr: string;
  declare shortName: string | null;
  // declare issueAppointment: Date | string; // Time-only field (stored as Date for time picker compatibility)
  // declare dueAppointment: Date | string;   // Time-only field (stored as Date for time picker compatibility)

  buildForm() {
    const {
      nameEn,
      nameAr,
      shortName,
      // issueAppointment,
      // dueAppointment,
    } = this;

    return {
      // Backend field names (exact match with JSON)
      nameEn: [nameEn, [Validators.required, CustomValidators.pattern('ENG_NUM')]],
      nameAr: [nameAr, [Validators.required, CustomValidators.pattern('AR_NUM')]],
      shortName: [shortName, []],
      // issueAppointment: [issueAppointment, [Validators.required]],
      // dueAppointment: [dueAppointment, [Validators.required]],
    };
  }
}
