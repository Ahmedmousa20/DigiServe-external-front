import { AboutUs } from '@shared/models/features/lookups/about-us/aboutUs';
import { HttpInterceptorFn } from '@angular/common/http';
import { ModelInterceptorContract } from 'cast-response';

export class aboutUsInterceptor implements ModelInterceptorContract<AboutUs> {
  send(model: Partial<AboutUs>): Partial<AboutUs> {
    delete (model as any)['languageService'];
    return model;
  }

  receive(model: AboutUs): AboutUs {
    return model;
  }
}
