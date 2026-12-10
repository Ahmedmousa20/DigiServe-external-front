import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { FactoryService } from '@core/services/factory-service';
import { TermsAndConditionService } from '@core/services/lookups/terms-and-condition.service';
import { TermsAndConditionInterceptor } from '@core/interceptors/model-interceptors/lookups/terms-and-condition.interceptor';

const { send, receive } = new TermsAndConditionInterceptor();

@InterceptModel({ send, receive })
export class TermsAndCondition extends BaseCrudModel<TermsAndCondition, TermsAndConditionService> {
  override $$__service_name__$$: string = 'TermsAndConditionService';
  declare addressAr: string;
  declare address: string;
  declare descreptionAr: string;
  declare descreption: string;
  declare isActive: boolean;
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
    const { addressAr, address, isActive, descreption, descreptionAr } = this;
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
        this.descreptionAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      descreption: [
        this.descreption,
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
