import { ModelInterceptorContract } from 'cast-response';
import { ContactUsInfo } from '@shared/models/master/ContactInfo/contact-info';

export class ContactInfoInterceptor implements ModelInterceptorContract<ContactUsInfo> {
  receive(model: ContactUsInfo): ContactUsInfo {
    return model;
  }
  send(model: Partial<ContactUsInfo>): Partial<ContactUsInfo> {
    delete (model as any)['languageService'];
    return model;
  }
}
