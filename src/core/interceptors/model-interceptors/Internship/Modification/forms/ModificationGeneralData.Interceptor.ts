import { ModificationGeneralData } from '@shared/models/features/internship/Modification/forms/generalData';
import { ModelInterceptorContract } from 'cast-response';

export class ModificationGeneralDataInterceptor implements ModelInterceptorContract<ModificationGeneralData> {
  send(model: ModificationGeneralData): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }




  receive(model: ModificationGeneralData): ModificationGeneralData {
    // Transform the BE nested structure into flat model

    return model;
  }
}
