import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate, clearCalendarData } from '@core/utils/general-helper';
import { ModelInterceptorContract } from 'cast-response';
import { AccompanyingConsumptiveModification } from '@shared/models/features/summit/accompanying-consumptive/accompanying-consumptive-modification/accompanying-consumptive-modification';

export class AccompanyingConsumptiveModificationInterceptor implements ModelInterceptorContract<AccompanyingConsumptiveModification> {
  receive(data: any): AccompanyingConsumptiveModification {
    let model = new AccompanyingConsumptiveModification();

    if (!data) return model;
    model = { ...data };

    return model;
  }

  send(
    model: Partial<AccompanyingConsumptiveModification>
  ): Partial<AccompanyingConsumptiveModification> {
    const payload: Partial<AccompanyingConsumptiveModification> & Record<string, any> = {
      ...model,
    } as AccompanyingConsumptiveModification;
    if (payload.summitDate)
      payload.summitDate.timeFrom = dateToTimeOnlyString(
        model.summitDate?.timeFrom as Date | null
      ) as any;

    if (payload.summitDate)
      payload.summitDate.timeTo = dateToTimeOnlyString(
        model.summitDate?.timeTo as Date | null
      ) as any;
    if (payload.summitDate?.issueDateGregorian) {
      const formattedIssueDate = formatDateToISO(
        payload.summitDate.issueDateGregorian as unknown as Date
      );
      payload.summitDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.summitDate?.dueDateGregorian) {
      const formattedDueDate = formatDateToISO(
        payload.summitDate.dueDateGregorian as unknown as Date
      );
      payload.summitDate.dueDateGregorian = formattedDueDate as any;
    }

    if (payload.summitPlace) {
      payload.summitPlace.halls = payload.summitPlace.halls?.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    delete payload['$$__service_name__$$'];

    delete payload?.summitDate?.filesResetOnce;

    // The portal calendar is switched off for modification requests
    payload.declaration = clearCalendarData(payload.declaration);

    return payload;
  }
}
