import { Survey } from '@shared/models/features/setting/SurveyDetails/survey';
import { ModelInterceptorContract } from 'cast-response';

export class SurveyInterceptor implements ModelInterceptorContract<Survey> {
  receive(model: Survey): Survey {
    return model;
  }
  send(model: Partial<Survey>): Partial<Survey> {
    delete (model as any)['languageService'];
    return model;
  }
}
