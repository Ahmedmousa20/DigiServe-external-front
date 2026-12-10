import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class SharedsummitModifyToggle {
   //  Group 3: event-date
  declare isDateChanged: boolean;
  declare isPlaceChanged: boolean;

 buildForm() {
    const { isDateChanged, isPlaceChanged } = this;
    return {
      isDateChanged: [isDateChanged],
      isPlaceChanged: [isPlaceChanged],
    };
  }
}
