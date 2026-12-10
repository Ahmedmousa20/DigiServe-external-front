
import { parseServerDateAsLocalDateOnly, parseServerDateAsLocalDateOnlyV2 } from '@core/utils/general-helper';
import { WorkShopModification } from '@shared/models/features/workshop/Modification/workshopModification';

export class workshopModificationInterceptor {
  send(model: WorkShopModification): any {

    delete model.MeetingRequestModificationPlaceModel.halls
    delete model.MeetingRequestModificationPlaceModel.hallIdToAdd
    delete model.MeetingRequestModificationPlaceModel.isPlacePached
    delete model.MeetingRequestModificationDateModel.isDatePached
    // model.MeetingRequestModificationDateModel.issueDateGregorian = parseServerDateAsLocalDateOnlyV2( model.MeetingRequestModificationDateModel.issueDateGregorian);
    // model.MeetingRequestModificationDateModel.dueDateGregorian = parseServerDateAsLocalDateOnlyV2( model.MeetingRequestModificationDateModel.dueDateGregorian);

    return model;
  }

  receive(data: any): WorkShopModification {
    // لو محتاج تقرأ الرد من الـ backend، كمّله هنا
    return data;
  }
}
