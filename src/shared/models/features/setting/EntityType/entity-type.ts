import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { entityTypeInterceptor } from '@core/interceptors/model-interceptors/setting/entity-type.interceptor';
import { FactoryService } from '@core/services/factory-service';
import { EntityTypeService } from '@core/services/setting/entity-type.service';
import { LanguageService } from '@core/services/shared/language.service';
import { InterceptModel } from "cast-response";

const { send, receive } = new entityTypeInterceptor();

@InterceptModel({ send, receive })
export class EntityType extends BaseCrudModel<EntityType, EntityTypeService> {
    override $$__service_name__$$: string = 'EntityTypeService';
    declare nameAr: string;
    declare name: string;
    declare link: string;
    declare isActive: boolean;
    private languageService?: LanguageService;
    
    constructor() {
        super();
        this.languageService = FactoryService.getService('LanguageService');
    }

    getName(): string {
    return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? this.name
        : this.nameAr;
    }


}