import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate } from '@core/utils/general-helper';
import { ModelInterceptorContract } from 'cast-response';
import { WorkshopModification } from '@shared/models/features/meeting/workshop/workshop-modification';

export class WorkshopModificationInterceptor implements ModelInterceptorContract<WorkshopModification> {
  receive(data: any): WorkshopModification {
    let model = new WorkshopModification();

    if (!data) return model;
    model = { ...data };

    return model;
  }

  send(
    model: Partial<WorkshopModification>
  ): Partial<WorkshopModification> {
    const payload: Partial<WorkshopModification> & Record<string, any> = {
      ...model,
    } as WorkshopModification;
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
     if(payload?.meetingHostPlaceModel){
      delete payload.meetingHostPlaceModel.eventVenueSpace;
    }

    return payload;
  }
}
