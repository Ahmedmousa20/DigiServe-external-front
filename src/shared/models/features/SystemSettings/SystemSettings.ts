import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { SystemSettingsInterceptor } from '@core/interceptors/model-interceptors/SystemSettings/SystemSettings.interceptor';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { InterceptModel } from 'cast-response';

const { send, receive } = new SystemSettingsInterceptor();

@InterceptModel({ send, receive })
export class SystemSettings extends BaseCrudModel<
  SystemSettings,
  SystemSettingsService
> {
  override $$__service_name__$$: string = 'SystemSettingsService';
  declare id: number;
  declare typeId: number;
  declare nameAr: string;
  declare nameEn: string;
  declare value: string;
  declare key : string



  constructor() {
    super();
  }
  buildForm() {
     const { id, typeId, nameAr, nameEn, value } =
      this;

    return {
      // Map to template field names
      id: [id],
      typeId: [typeId],
      nameAr: [nameAr],
      nameEn: [nameEn],
      value: [value],
    };
  }
}
