import { Event } from '@shared/models/master/event/event';
import {
  dateToTimeString,
  formatDateToISO,
  timeStringToDate,
  toDateTime,
} from '@core/utils/general-helper';
import { HttpInterceptorFn } from '@angular/common/http';
import { ModelInterceptorContract } from 'cast-response';
export class eventInterceptor implements ModelInterceptorContract<Event> {
  send(model: Partial<Event>): Partial<Event> {
    delete (model as any)['languageService'];
    delete (model as any)['eventTypeAr'];
    delete (model as any)['eventTypeE'];

    const formattedFromDate = formatDateToISO(model.eventDateFrom as unknown as Date);
    formattedFromDate ? ((model as any).eventDateFrom = formattedFromDate) : null;
    const formattedToDate = formatDateToISO(model.eventDateTo as unknown as Date);
    formattedToDate ? ((model as any).eventDateTo = formattedToDate) : null;
    const formattedStartTime = dateToTimeString(model.eventStartTime as unknown as Date);
    formattedStartTime ? ((model as any).eventStartTime = formattedStartTime) : null;
    const formattedEndTime = dateToTimeString(model.eventEndTime as unknown as Date);
    formattedEndTime ? ((model as any).eventEndTime = formattedEndTime) : null;
    return model;
  }

  receive(model: Event): Event {
    return model;
  }
}
