import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { SurveyInterceptor } from '@core/interceptors/model-interceptors/setting/SurveyDetails/survey.interceptor';
import { FactoryService } from '@core/services/factory-service';
import { SurveyQuestionService } from '@core/services/setting/SurveyDetails/ServeyQuestion';
import { SurveyService } from '@core/services/setting/SurveyDetails/Survey.service';
import { LanguageService } from '@core/services/shared/language.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { FormBuilder, Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { SurveyQuestion } from './survey-question';

const { send, receive } = new SurveyInterceptor();
@InterceptModel({ send, receive })
export class Survey extends BaseCrudModel<Survey, SurveyService> {
  override $$__service_name__$$: string = 'SurveyService';
  declare address_Ar: string;
  declare address_En: string;
  declare date_From: string;
  declare date_To: Date;
  declare fkMessageTypeId: number;
  declare description_Ar: string;
  declare description_En: string;
  declare messageTypeAr: string;
  declare messageTypeE: string;
  declare isActive?: boolean;
  declare isSendToAll: boolean;
  //declare isSendToStackholder: boolean;
  declare concurrencyUpdateVersion: string;
  private languageService?: LanguageService;
  questions!: SurveyQuestion[];
  private fb!: FormBuilder;
  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  //   getName(): string {
  //     return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
  //       ? this.address
  //       : this.addressAr;
  //   }

  getType(): string {
    return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? this.messageTypeE
      : this.messageTypeAr;
  }

  buildForm() {
    const {
      address_Ar,
      address_En,
      date_From,
      date_To,
      fkMessageTypeId,
      description_Ar,
      description_En,
      isActive,
      isSendToAll,
      questions,
      // isSendToStackholder,
    } = this;
    return {
      address_Ar: [
        address_Ar,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      address_En: [
        address_En,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      date_From: [
        date_From,
        [
          Validators.required,
          //   Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          //   Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      date_To: [
        date_To,
        [
          // Validators.required,
          //   Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          //   Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      fkMessageTypeId: [
        fkMessageTypeId,
        [
          Validators.required,
          //   Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          //   Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      description_Ar: [
        description_Ar,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.NOTES),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],

      description_En: [
        description_En,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.NOTES),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],

      isActive: [isActive !== undefined ? isActive : true],
      isSendToAll: [isSendToAll !== undefined ? isSendToAll : false],
      // isSendToStackholder: [isSendToStackholder !== undefined ? isSendToStackholder : true],
      questions: [questions],
    };
  }
}
