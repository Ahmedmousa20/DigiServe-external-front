import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { FactoryService } from '@core/services/factory-service';
import { LanguageService } from '@core/services/shared/language.service';
import { RegionInterceptor } from '@core/interceptors/model-interceptors/lookups/region.interceptor';
import { RegionService } from '@core/services/lookups/region.service';

const { send, receive } = new RegionInterceptor();

@InterceptModel({ send, receive })
export class Region extends BaseCrudModel<Region, RegionService> {
  override $$__service_name__$$: string = 'RegionService';
  declare nameAr: string;
  declare name: string;
  private languageService!: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  getName(): string {
    return this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? this.name
      : this.nameAr;
  }

  buildForm() {
    const { nameAr, name } = this;
    return {
      nameAr: [
        nameAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.REGION_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      name: [
        name,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.REGION_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
    };
  }
}
