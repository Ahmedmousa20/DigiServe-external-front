import { ModelInterceptorContract } from 'cast-response';
import { Service } from '@shared/models/features/Master/Service/service';

export class ServiceInterceptor implements ModelInterceptorContract<Service> {
  receive(model: Service): Service {
    return model;
  }
  send(model: Partial<Service>): Partial<Service> {
    delete (model as any)['languageService'];
    return model;
  }
}
