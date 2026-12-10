import { Speaker } from '@shared/models/features/Lecture/forms/speaker';
import { ModelInterceptorContract } from 'cast-response';

export class SpeakerInterceptor implements ModelInterceptorContract<Speaker> {
  send(model: any): any {
    return model;
  }

  receive(model: any): Speaker {
    const speaker = new Speaker();
    Object.assign(speaker, model);
    return speaker;
  }
}
