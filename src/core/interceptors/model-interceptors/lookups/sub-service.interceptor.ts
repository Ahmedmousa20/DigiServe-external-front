import { SubService } from '@shared/models/master/sub-service/subService';
import { HttpInterceptorFn } from '@angular/common/http';
import { ModelInterceptorContract } from 'cast-response';

export class subServiceInterceptor implements ModelInterceptorContract<SubService> {
  send(model: Partial<SubService>): Partial<SubService> {
    delete (model as any)['languageService'];
    delete (model as any)['subServiceSteps'];
    return model;
  }

  receive(model: SubService): SubService {
    return model;
  }
}
