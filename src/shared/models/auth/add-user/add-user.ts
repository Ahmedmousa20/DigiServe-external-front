import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { CustomValidators } from '@shared/validators/custom-validators';
import { FormArray, Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { FactoryService } from '@core/services/factory-service';
import { UserMangmentInterceptor } from '@core/interceptors/model-interceptors/auth/add-user.interceptor';
import { UserMangmentService } from '@core/services/auth/add-user-service';

const { send, receive } = new UserMangmentInterceptor();

@InterceptModel({ send, receive })
export class UserMangment extends BaseCrudModel<UserMangment, UserMangmentService> {
  override $$__service_name__$$: string = 'UserMangmentService';
  declare firstName: string;
  declare firstNameAr: string;
  declare lastName: string;
  declare lastNameAr: string;
  declare phoneNumber: string;
  declare password: string;
  declare isActive: boolean;
  declare email: string;
  declare electronicServices: boolean;
  declare events: boolean;
  declare mediaCenter: boolean;
  declare recruitment: boolean;
  declare usagePolicy: boolean;
  declare supportCenter: boolean;
  declare mailSubscriptions: boolean;
  declare promotion: boolean;
  declare settings: boolean;
  declare fullName: string;
  declare fullNameAr: string;
  declare privileges: any;
  private languageService?: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  buildForm() {
    const { firstNameAr, firstName, isActive } = this;
    return {
      firstNameAr: [
        firstNameAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      firstName: [
        firstName,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      lastNameAr: [
        this.lastNameAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      lastName: [
        this.lastName,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      phoneNumber: [
        this.phoneNumber,
        [Validators.required, CustomValidators.pattern('SAUDI_NUMBER')],
      ],
      email: [this.email, [Validators.required, CustomValidators.pattern('EMAIL')]],
      password: [this.password, [CustomValidators.pattern('PASSWORD')]],
      privileges: new FormArray([]),
      isActive: [isActive !== undefined ? isActive : true],
    };
  }
}
