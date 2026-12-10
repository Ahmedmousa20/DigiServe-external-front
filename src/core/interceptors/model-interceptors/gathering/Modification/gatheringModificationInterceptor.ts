
import { parseServerDateAsLocalDateOnly, parseServerDateAsLocalDateOnlyV2 } from '@/utils/general-helper';
import { GatheringModification } from '@shared/models/features/gathering/Modification/gatheringModification';

export class gatheringModificationInterceptor {
  send(model: GatheringModification): any {

    delete model.MeetingRequestModificationPlaceModel.halls
    delete model.MeetingRequestModificationPlaceModel.hallIdToAdd
    delete model.MeetingRequestModificationPlaceModel.isPlacePached
    delete model.MeetingRequestModificationDateModel.isDatePached
    // model.MeetingRequestModificationDateModel.issueDateGregorian = parseServerDateAsLocalDateOnlyV2( model.MeetingRequestModificationDateModel.issueDateGregorian);
    // model.MeetingRequestModificationDateModel.dueDateGregorian = parseServerDateAsLocalDateOnlyV2( model.MeetingRequestModificationDateModel.dueDateGregorian);

    return model;
  }

  receive(data: any): GatheringModification {
    // لو محتاج تقرأ الرد من الـ backend، كمّله هنا
    return data;
  }
}
