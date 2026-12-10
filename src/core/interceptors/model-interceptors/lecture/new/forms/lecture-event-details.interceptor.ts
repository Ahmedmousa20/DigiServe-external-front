import { ModelInterceptorContract } from 'cast-response';
import { extractTimeString, parseTimeStringToDate } from '@shared/utils/date-converter.util';
import { LectureEventDetails } from '@shared/models/features/Lecture/forms';

export class LectureEventDetailsInterceptor implements ModelInterceptorContract<LectureEventDetails> {
  send(model: any): any {


    return model;
  }

  receive(model: any): LectureEventDetails {


    return model;
  }
}
