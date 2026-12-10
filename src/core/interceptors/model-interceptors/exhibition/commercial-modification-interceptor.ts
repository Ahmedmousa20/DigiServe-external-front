import { BaseDynamicInterceptor } from '@core/contracts/base-dynamic-interceptor';
import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate, clearCalendarData } from '@core/utils/general-helper';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { CommercialModification } from '@shared/models/features/exhibition/commercial/commercial-modification/commercial-modification';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ModelInterceptorContract } from 'cast-response';

export class CommercialModificationInterceptor implements ModelInterceptorContract<CommercialModification> {
  receive(data: any): CommercialModification {
    let model = new CommercialModification();

    if (!data) return model;
    model = { ...data };

    // top-level fields
    // model.id = data.id;
    // model.informativeDate.timeFrom = timeOnlyToDate(data.informativeDate.timeFrom);
    // model.informativeDate.timeTo = timeOnlyToDate(data.informativeDate.timeTo);
    return model;
  }

  send(model: Partial<CommercialModification>): Partial<CommercialModification> {
    const payload: Partial<CommercialModification> & Record<string, any> = {
      ...model,
    } as CommercialModification;
    if (payload.commercialDate)
      payload.commercialDate.timeFrom = dateToTimeOnlyString(
        model.commercialDate?.timeFrom as Date | null
      ) as any;

    if (payload.commercialDate)
      payload.commercialDate.timeTo = dateToTimeOnlyString(
        model.commercialDate?.timeTo as Date | null
      ) as any;
    if (payload.commercialDate?.issueDateGregorian) {
      const formattedIssueDate = formatDateToISO(
        payload.commercialDate.issueDateGregorian as unknown as Date
      );
      payload.commercialDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.commercialDate?.dueDateGregorian) {
      const formattedDueDate = formatDateToISO(
        payload.commercialDate.dueDateGregorian as unknown as Date
      );
      payload.commercialDate.dueDateGregorian = formattedDueDate as any;
    }

    if (payload.commercialPlace) {
      payload.commercialPlace.halls = payload.commercialPlace.halls?.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    //  payload.halls = payload.halls?.map((item : any) => ({fkHallId: item.id}));

    delete payload['$$__service_name__$$'];

    delete payload?.commercialDate?.filesResetOnce;

    // The portal calendar is switched off for modification requests
    payload.declaration = clearCalendarData(payload.declaration);

    return payload;
  }
}
