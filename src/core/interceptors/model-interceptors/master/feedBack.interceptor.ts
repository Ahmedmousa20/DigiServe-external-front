import { ModelInterceptorContract } from 'cast-response';
import { formatDateToISO } from '@core/utils/general-helper';
import { FeedBack } from '@shared/models/master/FeedBack/feedBack';

export class FeedBackInterceptor implements ModelInterceptorContract<FeedBack> {
  receive(model: FeedBack): FeedBack {
    return model;
  }
  send(model: Partial<FeedBack>): Partial<FeedBack> {
    delete (model as any)['languageService'];
    return model;
  }
}
