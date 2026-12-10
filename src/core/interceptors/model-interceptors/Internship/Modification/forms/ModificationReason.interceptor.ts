import { ModificationReason } from '@shared/models/features/internship/Modification/forms/ModificationReason';
import { ModelInterceptorContract } from 'cast-response';

export class ModificationReasonInterceptor implements ModelInterceptorContract<ModificationReason> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: ModificationReason): ModificationReason {
    // Transform the BE nested structure into flat model

    return model;
  }
}
