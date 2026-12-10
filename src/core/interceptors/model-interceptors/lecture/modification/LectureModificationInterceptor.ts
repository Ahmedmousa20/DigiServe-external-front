import { LectureModification } from "@shared/models/features/Lecture/modification/lectureModificationI";


export class LectureModificationInterceptor {
  send(model: LectureModification): any {

    delete model.MeetingRequestModificationPlaceModel.halls
    delete model.MeetingRequestModificationPlaceModel.hallIdToAdd
    delete model.MeetingRequestModificationPlaceModel.isPlacePached
    delete model.MeetingRequestModificationDateModel.lectureDateHijri
    delete model.MeetingRequestModificationDateModel.isDatePached

    return model;
  }

  receive(data: any): LectureModification {
    // لو محتاج تقرأ الرد من الـ backend، كمّله هنا
    return data;
  }
}
