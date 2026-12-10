import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class    InformativeAttachments {
declare urls: any[];

  buildForm() {
    return {
      urls: [this.urls, []],
    };
  }
}
