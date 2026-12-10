import { LectureEventOwner } from '@shared/models/features/Lecture/forms/lecture-event-owner';
import { EventOwner } from '@shared/models/features/workshop/forms/event-owner';
import { ModelInterceptorContract } from 'cast-response';

export class LectureEventOwnerInterceptor implements ModelInterceptorContract<LectureEventOwner> {
  send(model: any): any {
    return model;
  }

  receive(model: any): LectureEventOwner {
    const eventOwner = new LectureEventOwner();
    Object.assign(eventOwner, model);
    return eventOwner;
  }
}
