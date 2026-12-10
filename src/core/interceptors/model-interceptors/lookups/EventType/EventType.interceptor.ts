import { EventType } from '@shared/models/features/lookups/EventType/EventType';
import { ModelInterceptorContract } from 'cast-response';
export class EventTypeInterceptor implements ModelInterceptorContract<EventType> {
  receive(model: EventType): EventType {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<EventType>): Partial<EventType> {
    delete (model as any)['languageService'];
    return model;
  }
}
