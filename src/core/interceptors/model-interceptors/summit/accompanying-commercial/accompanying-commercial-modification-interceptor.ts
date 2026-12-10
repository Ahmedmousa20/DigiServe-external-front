import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate, clearCalendarData } from '@core/utils/general-helper';
import { AccompanyingCommercialModification } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial-modification';
import { ModelInterceptorContract } from 'cast-response';

export class AccompanyingCommercialModificationInterceptor implements ModelInterceptorContract<AccompanyingCommercialModification> {
  receive(data: any): AccompanyingCommercialModification {
    let model = new AccompanyingCommercialModification();

    if (!data) return model;
    model = { ...data };

    return model;
  }

  send(
    model: Partial<AccompanyingCommercialModification>
  ): Partial<AccompanyingCommercialModification> {
    const payload: Partial<AccompanyingCommercialModification> & Record<string, any> = {
      ...model,
    } as AccompanyingCommercialModification;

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
