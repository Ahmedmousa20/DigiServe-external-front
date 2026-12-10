import { LectureModificationReason } from '@shared/models/features/Lecture/modification/forms/lectureModificationReason';
import { ModelInterceptorContract } from 'cast-response';

export class LectureModificationReasonInterceptor implements ModelInterceptorContract<LectureModificationReason> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: LectureModificationReason): LectureModificationReason {
    // Transform the BE nested structure into flat model

    return model;
  }
}
