import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { fromBeforeToValidator } from '@shared/validators/fromBeforeToValidator';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class EventDate {
   //  Group 3: event-date
  declare issueDateGregorian?: Date;
  declare dueDateGregorian?: Date;
  declare timeFrom: Date | null;
  declare timeTo: Date | null;
  declare issueDateHijri?: string;
  declare dueDateHijri?: string;

 buildForm() {
    const { issueDateGregorian, dueDateGregorian, timeFrom, timeTo,issueDateHijri, dueDateHijri } = this;
    return {
      issueDateGregorian: [issueDateGregorian, [Validators.required]],
      dueDateGregorian: [dueDateGregorian, [Validators.required]],
      timeFrom: [timeFrom, [Validators.required]],
      timeTo: [timeTo, [Validators.required]],
     issueDateHijri: [issueDateHijri],
      dueDateHijri: [ dueDateHijri],

    };
  }
}
