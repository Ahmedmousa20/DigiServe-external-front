  import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';


export class SharedMeetingServiceAttachment {
  // serviceAttachmentModel
  declare urls: string[];
  declare attachmentUrl: string;

  buildForm() {
    const { urls } = this;

    return {
      // Backend field names (exact match with JSON)
      urls: [urls || [],],
    };
  }
}
