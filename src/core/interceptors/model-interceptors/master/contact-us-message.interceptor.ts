import { ContactUsMessage } from '@shared/models/master/contact-us-message/contact-us-message';
import { ModelInterceptorContract } from 'cast-response';

export class ContactUsMessageInterceptor implements ModelInterceptorContract<ContactUsMessage> {
  receive(model: ContactUsMessage): ContactUsMessage {
    return model;
  }
  send(model: Partial<ContactUsMessage>): Partial<ContactUsMessage> {
    delete (model as any)['statusNameAr'];
    delete (model as any)['statusName'];
    delete (model as any)['messageTypeAr'];
    delete (model as any)['messageTypeE'];

    delete (model as any)['languageService'];
    return model;
  }
}
