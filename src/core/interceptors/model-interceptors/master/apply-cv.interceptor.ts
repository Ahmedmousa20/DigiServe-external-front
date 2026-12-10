import { ApplyCv } from '@shared/models/master/apply-cv/apply-cv';
import { ModelInterceptorContract } from 'cast-response';

export class ApplyCvInterceptor implements ModelInterceptorContract<ApplyCv> {
  receive(model: ApplyCv): ApplyCv {


    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<ApplyCv>): Partial<ApplyCv> {
    delete (model as any)['languageService'];
    return model;
  }
}
