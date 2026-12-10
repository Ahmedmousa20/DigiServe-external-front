import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { ServiceInterceptor } from '@core/interceptors/model-interceptors/master/service.interceptor';
import { FactoryService } from '@core/services/factory-service';
import { ServiceService } from '@core/services/Master/Service/service.service';
import { LanguageService } from '@core/services/shared/language.service';
import { InterceptModel } from 'cast-response';
const { send, receive } = new ServiceInterceptor();

export class EntityType {
  FkEntityTypeId: number = 0;
}

export class SubServices {
  declare nameAr: string;
  declare name: string;
  declare descriptionAr: string;
  declare description: string;
  declare isActive: string;
  declare icon: string;
  declare id: number;
  declare parentServiceId: number;
  declare serviceEntityTypes: EntityType;
}

@InterceptModel({ send, receive })
export class Service extends BaseCrudModel<Service, ServiceService> {
  override $$__service_name__$$: string = 'ServiceService';

  declare nameAr: string;
  declare name: string;
  declare descriptionAr: string;
  declare description: string;
  declare isActive: string;
  declare icon: string;
  declare parentServiceId: number;
  declare parentServiceName: string;
  declare subServices: SubServices;
  declare serviceEntityTypes: EntityType;
  private languageService?: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  getName(): string {
    return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH ? this.nameAr : this.nameAr;
  }

  buildForm() {}
}
