import { MainService } from '@shared/models/master/main-service/main-service';
import { map } from 'rxjs';
import { ModelInterceptorContract } from 'cast-response';

export class MainServiceInterceptor implements ModelInterceptorContract<MainService> {
  receive(model: MainService): MainService {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<MainService>): Partial<MainService> {
    delete (model as any)['languageService'];
    return model;
  }
}
