import { ModelInterceptorContract } from 'cast-response';
import { formatDateToISO } from '@core/utils/general-helper';
import { Rate } from '@shared/models/master/rate/rate';

export class RateInterceptor implements ModelInterceptorContract<Rate> {
  receive(model: Rate): Rate {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<Rate>): Partial<Rate> {
    // const formattedDate = formatDateToISO(model.newsDate as Date);
    // formattedDate ?  (model as any).newsDate = formattedDate : null
    // delete (model as any)['languageService'];

    return model;
  }
}
