import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { aboutUsInterceptor } from '@core/interceptors/model-interceptors/lookups/about-us.interceptor';
import { FactoryService } from '@core/services/factory-service';
import { AboutUsService } from '@core/services/lookups/about-us.service';
import { LanguageService } from '@core/services/shared/language.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new aboutUsInterceptor();

@InterceptModel({ send, receive })
export class AboutUs extends BaseCrudModel<AboutUs, AboutUsService> {
  override $$__service_name__$$: string = 'AboutUsService';
  declare address: string;
  declare addressAr: string;
  declare descreption: string;
  declare descreptionAr: string;
  declare isActive: string;
  private languageService?: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  getName(): string {
    return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? this.address
      : this.addressAr;
  }

  buildForm() {
    const { addressAr, address, descreptionAr, descreption, isActive } = this;
    return {
      addressAr: [
        addressAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      address: [
        address,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      descreptionAr: [
        descreptionAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      descreption: [
        descreption,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      isActive: [isActive !== undefined ? isActive : true],
    };
  }
}
