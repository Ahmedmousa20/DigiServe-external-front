import { ServiceAttachment } from '@shared/models/features/gathering/forms/service-attachment';
import { ModelInterceptorContract } from 'cast-response';

export class serviceAttachmentInterceptor implements ModelInterceptorContract<ServiceAttachment> {
  send(model: any): any {
    return model;
  }

  receive(model: any): ServiceAttachment {
    const serviceAttachment = new ServiceAttachment();
    Object.assign(serviceAttachment, model);
    return serviceAttachment;
  }
}
