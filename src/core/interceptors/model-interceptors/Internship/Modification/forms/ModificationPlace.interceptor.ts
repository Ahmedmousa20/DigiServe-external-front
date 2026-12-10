import { ModificationPlace } from '@shared/models/features/internship/Modification/forms/ModificationPlace';
import { ModelInterceptorContract } from 'cast-response';

export class ModificationPlaceInterceptor
  implements ModelInterceptorContract<ModificationPlace>
{
  send(model: ModificationPlace): any {
    return model
  }

  receive(model: any): ModificationPlace {
    return model

   }
}
