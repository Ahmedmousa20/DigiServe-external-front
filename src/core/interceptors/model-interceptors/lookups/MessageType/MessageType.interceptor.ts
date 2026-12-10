import { MessageType } from '@shared/models/features/lookups/MessgaeType/message-type';
import { ModelInterceptorContract } from 'cast-response';

export class MessageTypeInteceptor implements ModelInterceptorContract<MessageType> {
  receive(model: MessageType): MessageType {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<MessageType>): Partial<MessageType> {
    delete (model as any)['languageService'];
    return model;
  }
}
