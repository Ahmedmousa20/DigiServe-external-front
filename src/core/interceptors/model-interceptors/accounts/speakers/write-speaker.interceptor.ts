import { WriteSpeakerModel } from '@shared/models/accounts/speakers/write-models/write-speaker-model';
import { ModelInterceptorContract } from 'cast-response';

export class WriteSpeakerInterceptor
  implements ModelInterceptorContract<WriteSpeakerModel> {
  send(
    model: Partial<WriteSpeakerModel>
  ): Partial<WriteSpeakerModel> {
    // write logic while send
    return model;
  }

  receive(model: WriteSpeakerModel): WriteSpeakerModel {
    // write logic while receive
    return model;
  }
}
