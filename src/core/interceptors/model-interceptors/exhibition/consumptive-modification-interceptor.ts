import { BaseDynamicInterceptor } from '@core/contracts/base-dynamic-interceptor';
import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate, clearCalendarData } from '@core/utils/general-helper';
import { ConsumptiveModification } from '@shared/models/features/exhibition/consumptive/consumptive-modification/consumptive-modification';
import { ModelInterceptorContract } from 'cast-response';

export class ConsumptiveModificationInterceptor implements ModelInterceptorContract<ConsumptiveModification> {
  receive(data: any): ConsumptiveModification {
    let model = new ConsumptiveModification();

    if (!data) return model;
    model = { ...data };
    return model;
  }

  send(model: Partial<ConsumptiveModification>): Partial<ConsumptiveModification> {
    const payload: Partial<ConsumptiveModification> & Record<string, any> = {
      ...model,
    } as ConsumptiveModification;
    if (payload.consumptiveDate)
      payload.consumptiveDate.timeFrom = dateToTimeOnlyString(
        model.consumptiveDate?.timeFrom as Date | null
      ) as any;

    if (payload.consumptiveDate)
      payload.consumptiveDate.timeTo = dateToTimeOnlyString(
        model.consumptiveDate?.timeTo as Date | null
      ) as any;
    if (payload.consumptiveDate?.issueDateGregorian) {
      const formattedIssueDate = formatDateToISO(
        payload.consumptiveDate.issueDateGregorian as unknown as Date
      );
      payload.consumptiveDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.consumptiveDate?.dueDateGregorian) {
      const formattedDueDate = formatDateToISO(
        payload.consumptiveDate.dueDateGregorian as unknown as Date
      );
      payload.consumptiveDate.dueDateGregorian = formattedDueDate as any;
    }

    if (payload.consumptivePlace) {
      payload.consumptivePlace.halls = payload.consumptivePlace.halls?.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    delete payload['$$__service_name__$$'];
    delete payload?.consumptiveDate?.filesResetOnce;
    delete payload?.consumptiveDate?.issueDateGregorianForConsumptiveDates;
    delete payload?.consumptiveDate?.dueDateGregorianForConsumptiveDates;
    delete payload?.consumptiveDate?.issueDateHijriForConsumptiveDates;
    delete payload?.consumptiveDate?.dueDateHijriForConsumptiveDates;
    delete payload?.consumptiveDate?.disabledConsumptiveDates;
    // The portal calendar is switched off for modification requests
    payload.declaration = clearCalendarData(payload.declaration);

    return payload;
  }
}
