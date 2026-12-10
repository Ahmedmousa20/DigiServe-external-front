import { Newsletter } from '@shared/models/master/newsletter/newsletter';
import { formatDateToISO, toDateTime } from '@core/utils/general-helper';
import { HttpInterceptorFn } from '@angular/common/http';
import { ModelInterceptorContract } from 'cast-response';

export class newsletterInterceptor implements ModelInterceptorContract<Newsletter> {
  receive(model: Newsletter): Newsletter {
    model.sendTime = model.sendTime ? toDateTime(model.sendTime) : null;
    return model;
  }
  send(model: Partial<Newsletter>): Partial<Newsletter> {
    delete (model as any)['languageService'];
    delete (model as any)['messageTypeAr'];
    delete (model as any)['messageTypeE'];
    const formattedDate = formatDateToISO(model.sendTime as Date);
    formattedDate ? ((model as any).sendTime = formattedDate) : null;
    return model;
  }
}
