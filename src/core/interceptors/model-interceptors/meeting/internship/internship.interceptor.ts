import { dateToTimeOnlyString, formatDateToISO } from '@core/utils/general-helper';
import { ModelInterceptorContract } from 'cast-response';
import { Internship } from '@shared/models/features/meeting/internship/internship';

export class InternshipInterceptor implements ModelInterceptorContract<Internship> {
  receive(data: any): Internship {
    let model = new Internship();
    if (!data) return model;
    model = { ...data };
    return model;
  }

  send(model: Partial<Internship>): Partial<Internship> {
    const payload = { ...model } as any;

    if (payload.meetingRequestCategoryAndAddressModel) {
      payload.meetingRequestCategoryAndAddressModel.issueAppointment = dateToTimeOnlyString(
        model.meetingRequestCategoryAndAddressModel?.issueAppointment as Date | null
      ) as any;
      payload.meetingRequestCategoryAndAddressModel.dueAppointment = dateToTimeOnlyString(
        model.meetingRequestCategoryAndAddressModel?.dueAppointment as Date | null
      ) as any;

      if (payload.meetingRequestCategoryAndAddressModel.issueDateGregorian) {
        payload.meetingRequestCategoryAndAddressModel.issueDateGregorian = formatDateToISO(
          payload.meetingRequestCategoryAndAddressModel.issueDateGregorian as unknown as Date
        ) as any;
      }

      if (payload.meetingRequestCategoryAndAddressModel.dueDateGregorian) {
        payload.meetingRequestCategoryAndAddressModel.dueDateGregorian = formatDateToISO(
          payload.meetingRequestCategoryAndAddressModel.dueDateGregorian as unknown as Date
        ) as any;
      }
    }


      if(payload.meetingRequestCategoryAndAddressModel.fkActiveParticipantId == "other"){
      payload.meetingRequestCategoryAndAddressModel.fkActiveParticipantId = null;
    }


    // if (payload.meetingHostPlaceModel) {
    //   if (Array.isArray(payload.meetingHostPlaceModel.hallIds)) {
    //     payload.meetingHostPlaceModel.hallIds = payload.meetingHostPlaceModel.hallIds.map((item: any) => ({
    //       fkHallId: item.id,
    //     }));
    //   }
    // }
 if (payload.meetingHostPlaceModel) {
      payload.meetingHostPlaceModel.hallIds = payload.meetingHostPlaceModel.hallIds?.map(
        (item: any) => ({
          fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
        })
      );
    }

    if (payload.meetingRequestCategoryAndAddressModel )  {

      if (Array.isArray(payload.meetingRequestCategoryAndAddressModel.meetingMediaCoverageLevels)) {
        payload.meetingRequestCategoryAndAddressModel.meetingMediaCoverageLevels =
          payload.meetingRequestCategoryAndAddressModel.meetingMediaCoverageLevels.map((item: any) => ({
            fkMediaCoverageLevel: item.id,
          }));
      }
    }



    delete payload['$$__service_name__$$'];
    delete payload.informativeManagerModalDataModel;
    if (payload.meetingRequestOwnerDataModel) {
      delete payload.meetingRequestOwnerDataModel.mangersData;
    }
     if(payload?.meetingHostPlaceModel){
      delete payload.meetingHostPlaceModel.eventVenueSpace;
    }
    return payload;
  }
}
