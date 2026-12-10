import { map } from 'rxjs';
import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { ModelInterceptorContract } from 'cast-response';
import { News } from '@shared/models/master/news/news';
import { formatDateToISO } from '@core/utils/general-helper';
import { Job } from '@shared/models/master/job/job';

export class JobInterceptor implements ModelInterceptorContract<Job> {
  receive(model: Job): Job {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<Job>): Partial<Job> {
    const formattedDateStart = formatDateToISO(model.jobDate as Date);
    formattedDateStart ? ((model as any).jobDate = formattedDateStart) : null;

    const formattedDateExpire = formatDateToISO(model.jobExpirationDate as Date);
    formattedDateExpire ? ((model as any).jobExpirationDate = formattedDateExpire) : null;
    delete (model as any)['languageService'];
    return model;
  }
}
