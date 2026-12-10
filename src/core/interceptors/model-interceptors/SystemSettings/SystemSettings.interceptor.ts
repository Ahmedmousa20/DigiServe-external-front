import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { ModelInterceptorContract } from 'cast-response';

export class SystemSettingsInterceptor implements ModelInterceptorContract<SystemSettings> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    // const mappedModel = this.mapFormFieldsToBackend(model);

    return model;
  }

  receive(model: any): SystemSettings {
    // Transform the BE nested structure into flat model
    return model;
  }
}
