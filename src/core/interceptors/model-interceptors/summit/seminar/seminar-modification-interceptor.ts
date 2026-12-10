import { dateToTimeOnlyString, formatDateToISO, clearCalendarData } from '@core/utils/general-helper';
import { SeminarModification } from '@shared/models/features/summit/seminar/seminar-modification';
import { ModelInterceptorContract } from 'cast-response';

export class SeminarModificationInterceptor implements ModelInterceptorContract<SeminarModification> {
  receive(data: any): SeminarModification {
    let model = new SeminarModification();

    if (!data) return model;
    model = { ...data };

    return model;
  }

  send(model: Partial<SeminarModification>): Partial<SeminarModification> {
    const payload: Partial<SeminarModification> & Record<string, any> = {
      ...model,
    } as SeminarModification;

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
