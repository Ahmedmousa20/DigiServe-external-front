import { LectureEventDetailsInterceptor } from '@core/interceptors/model-interceptors/lecture/new/forms/lecture-event-details.interceptor';
import { eventDetailsInterceptor } from '@/model-interceptors/workshop/forms/event-details.interceptor';
import { CustomValidators } from '@/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new LectureEventDetailsInterceptor();

@InterceptModel({ send, receive })
export class LectureEventDetails {
  // meetingRequestDataModel
  declare nameEn: string;
  declare nameAr: string;
  declare shortName: string | null;

  buildForm() {
    const {
      nameEn,
      nameAr,
      shortName,

    } = this;

    return {
      // Backend field names (exact match with JSON)
      nameEn: [nameEn, [Validators.required, CustomValidators.pattern('ENG_NUM')]],
      nameAr: [nameAr, [Validators.required, CustomValidators.pattern('AR_NUM')]],
      shortName: [shortName, []],

    };
  }
}
