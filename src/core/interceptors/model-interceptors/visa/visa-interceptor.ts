import { ModelInterceptorContract } from 'cast-response';
import { Visa } from '@shared/models/features/visa/visa';

export class VisaInterceptor implements ModelInterceptorContract<Visa> {
  receive(data: any): Visa {
    let model = new Visa();

    if (!data) return model;
    model = { ...data };

    return model;
  }

  send(model: Partial<Visa>): Partial<Visa> {
    const payload: Partial<Visa> & Record<string, any> = {
      ...model,
    } as Visa;

    delete payload['$$__service_name__$$'];

    return payload;
  }
}
