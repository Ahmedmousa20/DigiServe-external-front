import { LectureServiceAttachment } from '@shared/models/features/Lecture/forms';
import { ServiceAttachment } from '@shared/models/features/workshop/forms/service-attachment';
import { ModelInterceptorContract } from 'cast-response';

export class LectureServiceAttachmentInterceptor implements ModelInterceptorContract<LectureServiceAttachment> {
  send(model: any): any {
    return model;
  }

  receive(model: any): LectureServiceAttachment {
    const serviceAttachment = new LectureServiceAttachment();
    Object.assign(serviceAttachment, model);
    return serviceAttachment;
  }
}
