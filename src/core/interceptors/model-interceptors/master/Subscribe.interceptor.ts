import { ModelInterceptorContract } from 'cast-response';
import { Subscribe } from '@shared/models/master/Subscribe/subscribe';

export class FaqInterceptor implements ModelInterceptorContract<Subscribe> {
  receive(model: Subscribe): Subscribe {
    return model;
  }
  send(model: Partial<Subscribe>): Partial<Subscribe> {
    delete (model as any)['languageService'];
    return model;
  }
}
