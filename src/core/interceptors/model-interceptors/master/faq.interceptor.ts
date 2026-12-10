import { ModelInterceptorContract } from 'cast-response';
import { formatDateToISO } from '@core/utils/general-helper';
import { Faq } from '@shared/models/master/faq/faq';

export class FaqInterceptor implements ModelInterceptorContract<Faq> {
  receive(model: Faq): Faq {
    return model;
  }
  send(model: Partial<Faq>): Partial<Faq> {
    delete (model as any)['languageService'];
    return model;
  }
}
