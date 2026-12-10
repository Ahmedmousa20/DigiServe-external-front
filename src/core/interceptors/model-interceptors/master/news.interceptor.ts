import { map } from 'rxjs';
import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { ModelInterceptorContract } from 'cast-response';
import { News } from '@shared/models/master/news/news';
import { formatDateToISO } from '@core/utils/general-helper';

export class NewsInterceptor implements ModelInterceptorContract<News> {
  receive(model: News): News {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<News>): Partial<News> {
    const formattedDate = formatDateToISO(model.newsDate as Date);
    formattedDate ? ((model as any).newsDate = formattedDate) : null;
    delete (model as any)['languageService'];
    return model;
  }
}
