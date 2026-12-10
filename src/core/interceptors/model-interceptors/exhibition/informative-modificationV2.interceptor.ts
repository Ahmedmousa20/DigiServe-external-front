import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate, clearCalendarData } from '@core/utils/general-helper';
import { InformativeModificationV2 } from '@shared/models/features/exhibition/informative/informative-modification-v2/informative-modification-v2';
import { ModelInterceptorContract } from 'cast-response';

export class InformativeModificationV2Interceptor implements ModelInterceptorContract<InformativeModificationV2> {
  receive(data: any): InformativeModificationV2 {
    let model = new InformativeModificationV2();
    if (!data) return model;
    model = { ...data };
    // top-level fields
    // model.id = data.id;
    // model.informativeDate.timeFrom = timeOnlyToDate(data.informativeDate.timeFrom);
    // model.informativeDate.timeTo = timeOnlyToDate(data.informativeDate.timeTo);
    return model;
  }

  send(model: Partial<InformativeModificationV2>): Partial<InformativeModificationV2> {
    const payload: Partial<InformativeModificationV2> & Record<string, any> = {
      ...model,
    } as InformativeModificationV2;
    if (payload.informativeDate)
      payload.informativeDate.timeFrom = dateToTimeOnlyString(
        model.informativeDate?.timeFrom as Date | null
      ) as any;

    if (payload.informativeDate)
      payload.informativeDate.timeTo = dateToTimeOnlyString(
        model.informativeDate?.timeTo as Date | null
      ) as any;
    if (payload.informativeDate?.issueDateGregorian) {
      const formattedIssueDate = formatDateToISO(
        payload.informativeDate.issueDateGregorian as unknown as Date
      );
      payload.informativeDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.informativeDate?.dueDateGregorian) {
      const formattedDueDate = formatDateToISO(
        payload.informativeDate.dueDateGregorian as unknown as Date
      );
      payload.informativeDate.dueDateGregorian = formattedDueDate as any;
    }

    if (payload.informativePlace) {
      payload.informativePlace.halls = payload.informativePlace.halls?.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    //  payload.halls = payload.halls?.map((item : any) => ({fkHallId: item.id}));

    delete payload['$$__service_name__$$'];

    delete payload?.informativeDate?.filesResetOnce;

    // The portal calendar is switched off for modification requests
    payload.declaration = clearCalendarData(payload.declaration);

    return payload;
  }
}
