import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate } from '@core/utils/general-helper';
import { ModelInterceptorContract } from 'cast-response';
import { InternshipModification } from '@shared/models/features/meeting/internship/internship-modification';

export class InternshipModificationInterceptor implements ModelInterceptorContract<InternshipModification> {
  receive(data: any): InternshipModification {
    let model = new InternshipModification();

    if (!data) return model;
    model = { ...data };

    return model;
  }

  send(model: Partial<InternshipModification>): Partial<InternshipModification> {
    const payload: Partial<InternshipModification> & Record<string, any> = {
      ...model,
    } as InternshipModification;
    if (payload.meetingDate)
      payload.meetingDate.issueAppointment = dateToTimeOnlyString(
        model.meetingDate?.issueAppointment as Date | null
      ) as any;

    if (payload.meetingDate)
      payload.meetingDate.dueAppointment = dateToTimeOnlyString(
        model.meetingDate?.dueAppointment as Date | null
      ) as any;
    if (payload.meetingDate?.issueDateGregorian) {
      const formattedIssueDate = formatDateToISO(
        payload.meetingDate.issueDateGregorian as unknown as Date
      );
      payload.meetingDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.meetingDate?.dueDateGregorian) {
      const formattedDueDate = formatDateToISO(
        payload.meetingDate.dueDateGregorian as unknown as Date
      );
      payload.meetingDate.dueDateGregorian = formattedDueDate as any;
    }

     if (payload.meetingHostPlaceModel) {
       payload.meetingHostPlaceModel.hallIds = payload.meetingHostPlaceModel.hallIds?.map(
         (item: any) => ({
           fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
         })
       );
     }

    delete payload['$$__service_name__$$'];

    delete payload?.meetingDate?.filesResetOnce;
    if (payload?.meetingHostPlaceModel) {
      delete payload.meetingHostPlaceModel.eventVenueSpace;
    }

    return payload;
  }
}
