import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { SurveyQuestionInterceptor } from '@core/interceptors/model-interceptors/setting/SurveyDetails/survey-question.interceptor';
import { FactoryService } from '@core/services/factory-service';
import { SurveyQuestionService } from '@core/services/setting/SurveyDetails/ServeyQuestion';
import { LanguageService } from '@core/services/shared/language.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { FormBuilder, Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new SurveyQuestionInterceptor();
@InterceptModel({ send, receive })
export class SurveyQuestion extends BaseCrudModel<SurveyQuestion, SurveyQuestionService> {
  override $$__service_name__$$: string = 'SurveyQuestionService';
  declare question_Ar: string;
  declare question_En: string;
  declare date: string;
  declare firstValue_Ar: string;
  declare firstValue_En: string;
  declare secondValue_Ar: string;
  declare secondValue_En: string;
  declare thirdValue_En: string;
  declare thirdValue_Ar: string;
  declare fkSurveyId: number;
  declare isAddNewField: boolean;
  declare concurrencyUpdateVersion: string;
  private languageService?: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  getName(): string {
    return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? this.question_En
      : this.question_Ar;
  }

  buildForm(fb: FormBuilder, fkSurveyId: number) {
    const {
      question_Ar,
      question_En,
      date,
      firstValue_Ar,
      firstValue_En,
      secondValue_Ar,
      secondValue_En,
      thirdValue_En,
      thirdValue_Ar,
      // fkSurveyId,
      isAddNewField,
    } = this;
    return {
      question_Ar: [
        'question_Ar',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      question_En: [
        'question_En',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      firstValue_Ar: [
        'firstValue_Ar',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      firstValue_En: [
        'firstValue_En',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      secondValue_Ar: [
        'secondValue_Ar',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      secondValue_En: [
        'secondValue_En',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      thirdValue_En: [
        'thirdValue_En',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      thirdValue_Ar: [
        'thirdValue_Ar',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      //   fkSurveyId: [
      //     this.model.id ? this.model.id : 0 || null,
      //     this.model.id ? Validators.required : [],
      //   ],
      //   isAddNewField: [false],

      fkSurveyId: [fkSurveyId ? fkSurveyId : 0 || null, fkSurveyId ? Validators.required : []],
      isAddNewField: [isAddNewField !== undefined ? isAddNewField : true],
    };
  }
}
