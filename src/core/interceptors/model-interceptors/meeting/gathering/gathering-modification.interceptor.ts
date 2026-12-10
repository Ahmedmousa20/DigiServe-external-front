import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate } from '@core/utils/general-helper';
import { ModelInterceptorContract } from 'cast-response';
import { GatheringModification } from '@shared/models/features/meeting/gathering/gathering-modification';

export class GatheringModificationInterceptor implements ModelInterceptorContract<GatheringModification> {
  receive(data: any): GatheringModification {
    let model = new GatheringModification();

    if (!data) return model;
    model = { ...data };

    return model;
  }

  send(model: Partial<GatheringModification>): Partial<GatheringModification> {
    const payload: Partial<GatheringModification> & Record<string, any> = {
      ...model,
    } as GatheringModification;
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
    // debugger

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
