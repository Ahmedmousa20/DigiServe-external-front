import { ModelInterceptorContract } from 'cast-response';
import { MailTemplate } from '@shared/models/features/setting/MailTemplate/mail-template';

export class mailTemplateInterceptor implements ModelInterceptorContract<MailTemplate> {
  receive(model: MailTemplate): MailTemplate {
    return model;
  }

  send(model: Partial<MailTemplate>): Partial<MailTemplate> {
    return model;
  }
}
