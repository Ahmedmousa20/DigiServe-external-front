import { eventDetailsInterceptor } from '@core/interceptors/model-interceptors/gathering/forms/event-details.interceptor';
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

  buildForm() {
    const { nameEn, nameAr, shortName } = this;

    return {
      // Backend field names (exact match with JSON)
      nameEn: [nameEn, [Validators.required, CustomValidators.pattern('ENG_NUM')]],
      nameAr: [nameAr, [Validators.required, CustomValidators.pattern('AR_NUM')]],
      shortName: [shortName, []],
    };
  }
}
