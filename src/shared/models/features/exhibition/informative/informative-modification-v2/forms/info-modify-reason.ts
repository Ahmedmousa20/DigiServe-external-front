import { EDIT_REQUEST_REASON_VALIDATOR } from '@shared/validators/edit-request-reason.validator';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class InformativeModifyReason {
   //  Group 3: event-date
  declare editReason: string;

 buildForm() {
    const { editReason } = this;
    return {
      editReason: [editReason, EDIT_REQUEST_REASON_VALIDATOR],
    };
  }
}
