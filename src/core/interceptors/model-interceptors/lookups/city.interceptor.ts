import { City } from '@shared/models/features/lookups/city/city';
import { ModelInterceptorContract } from 'cast-response';

export class CityInterceptor implements ModelInterceptorContract<City> {
  receive(model: City): City {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<City>): Partial<City> {
    delete (model as any)['languageService'];
    return model;
  }
}
