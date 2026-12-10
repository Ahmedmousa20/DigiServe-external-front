import { LectureModificationPlace } from '@shared/models/features/Lecture/modification/forms/lectureModificationPlace';
import { ModelInterceptorContract } from 'cast-response';

export class LectureModificationPlaceInterceptor
  implements ModelInterceptorContract<LectureModificationPlace>
{
  send(model: LectureModificationPlace): any {
    return model
  }

  receive(model: any): LectureModificationPlace {
    return model

   }
}
