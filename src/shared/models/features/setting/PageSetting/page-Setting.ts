import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { HomePageSettingInterceptor } from '@core/interceptors/model-interceptors/setting/home-page-setting.interceptor';
import { FactoryService } from '@core/services/factory-service';
import { HomePageSettingService } from '@core/services/setting/HomePageSettings/home-Setting.service';
import { LanguageService } from '@core/services/shared/language.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new HomePageSettingInterceptor();

@InterceptModel({ send, receive })
export class HomePageSetting extends BaseCrudModel<HomePageSetting, HomePageSettingService> {
  override $$__service_name__$$: string = 'HomePageSettingService';
  declare addressHead: string;
  declare addressHeadAr: string;
  declare imageId: string;
  declare showTotalEvents: boolean;
  declare showTotalUsers: boolean;
  declare showContainedSection: boolean;
  declare discription: string;
  declare discriptionAr: string;
  declare addressMiddel: string;
  declare addressMiddleAr: string;
  declare linkedInLink: string;
  declare siteLink: string;
  declare concurrencyUpdateVersion: string;
  private languageService?: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  //   getName(): string {
  //     return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
  //       ? this.address
  //       : this.addressAr;
  //   }

  buildForm() {
    const {
      addressHeadAr,
      addressHead,
      imageId,
      showTotalEvents,
      showTotalUsers,
      showContainedSection,
      discription,
      discriptionAr,
      linkedInLink,
      addressMiddel,
      addressMiddleAr,
      siteLink,
    } = this;
    return {
      addressHeadAr: [
        addressHeadAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      addressHead: [
        addressHead,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      imageId: [
        imageId,
        [
          // Validators.required,
          //   Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          //   Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      discription: [
        discription,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],

      discriptionAr: [
        discriptionAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],

      linkedInLink: [
        linkedInLink,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      addressMiddel: [
        addressMiddel,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],

      addressMiddleAr: [
        addressMiddleAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],

      siteLink: [
        siteLink,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      showTotalEvents: [showTotalEvents !== undefined ? showTotalEvents : true],
      showTotalUsers: [showTotalUsers !== undefined ? showTotalUsers : true],
      showContainedSection: [showContainedSection !== undefined ? showContainedSection : true],
    };
  }
}
