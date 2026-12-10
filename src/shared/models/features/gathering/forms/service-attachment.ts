import { serviceAttachmentInterceptor } from '@core/interceptors/model-interceptors/gathering/forms/service-attachment.interceptor';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new serviceAttachmentInterceptor();

@InterceptModel({ send, receive })
export class ServiceAttachment {
  // serviceAttachmentModel
  declare urls: string[];
  declare attachmentUrl: string;

  buildForm() {
    const { urls } = this;

    return {
      // Backend field names (exact match with JSON)
      urls: [urls || [], [Validators.required]],
    };
  }
}
