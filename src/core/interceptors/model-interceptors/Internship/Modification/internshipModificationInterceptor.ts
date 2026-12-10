import { InternshipModification } from '@shared/models/features/internship/Modification/internshipModification';

export class InternshipModificationInterceptor {
  send(model: InternshipModification): any {

    delete model.MeetingRequestModificationPlaceModel.halls
    delete model.MeetingRequestModificationPlaceModel.hallIdToAdd
    delete model.MeetingRequestModificationPlaceModel.isPlacePached
    delete model.MeetingRequestModificationDateModel.isDatePached
    return model;
  }

  receive(data: any): InternshipModification {
    // لو محتاج تقرأ الرد من الـ backend، كمّله هنا
    return data;
  }
}
