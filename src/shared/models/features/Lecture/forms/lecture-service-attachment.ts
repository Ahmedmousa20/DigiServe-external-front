import { LectureServiceAttachmentInterceptor } from '@core/interceptors/model-interceptors/lecture/new/forms/lecture-service-attachment.interceptor';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new LectureServiceAttachmentInterceptor();

@InterceptModel({ send, receive })
export class LectureServiceAttachment {
  // serviceAttachmentModel
  declare urls: string[];
  declare attachmentUrl: string;

  buildForm() {
    const { urls } = this;

    return {
      // Backend field names (exact match with JSON)
      urls: [urls || []],
    };
  }
}
