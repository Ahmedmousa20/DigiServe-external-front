import { LectureModificationGeneralData } from '@shared/models/features/Lecture/modification/forms/lectureGeneralData';
import { ModelInterceptorContract } from 'cast-response';

export class LectureModificationGeneralDataInterceptor implements ModelInterceptorContract<LectureModificationGeneralData> {
  send(model: LectureModificationGeneralData): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }




  receive(model: LectureModificationGeneralData): LectureModificationGeneralData {
    // Transform the BE nested structure into flat model

    return model;
  }
}
