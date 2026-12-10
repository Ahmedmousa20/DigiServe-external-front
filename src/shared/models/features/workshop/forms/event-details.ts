import { eventDetailsInterceptor } from '@core/interceptors/model-interceptors/workshop/forms/event-details.interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new eventDetailsInterceptor();

@InterceptModel({ send, receive })
export class eventDetails {
  // meetingRequestDataModel
  declare nameEn: string;
  declare nameAr: string;
  declare shortName: string | null;
  // Time properties moved to licenseType model

  buildForm() {
    const {
      nameEn,
      nameAr,
      shortName,
    } = this;

    return {
      // Backend field names (exact match with JSON)
      nameEn: [nameEn, [Validators.required, CustomValidators.pattern('ENG_NUM'), Validators.maxLength(250)]],
      nameAr: [nameAr, [Validators.required, CustomValidators.pattern('AR_NUM'), Validators.maxLength(250)]],
      shortName: [shortName, [Validators.maxLength(250)]],
    };
  }
}
