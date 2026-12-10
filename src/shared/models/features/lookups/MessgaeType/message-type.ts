import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { FactoryService } from '@core/services/factory-service';
import { LanguageService } from '@core/services/shared/language.service';
import { MessageTypeService } from '@core/services/lookups/message-type.service';
import { MessageTypeInteceptor } from '@core/interceptors/model-interceptors/lookups/MessageType/MessageType.interceptor';

const { send, receive } = new MessageTypeInteceptor();

@InterceptModel({ send, receive })
export class MessageType extends BaseCrudModel<MessageType, MessageTypeService> {
  override $$__service_name__$$: string = 'MessageTypeService';
  declare messageTypeE: string;
  declare messageTypeAr: string;
  declare messageCode: string;
  declare concurrencyUpdateVersion: string;
  declare isActive: boolean;
  private languageService!: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  getName(): string {
    return this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? this.messageTypeE
      : this.messageTypeAr;
  }

  buildForm() {
    const { concurrencyUpdateVersion, isActive, messageTypeE, messageCode, messageTypeAr } = this;
    return {
      messageTypeE: [
        messageTypeE,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      messageTypeAr: [
        messageTypeAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],

      messageCode: [
        messageCode,
        [
          //Validators.maxLength(CustomValidators.defaultLengths.NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          Validators.maxLength(CustomValidators.defaultLengths.MIN_LENGTH_MESSAGE),
        ],
      ],
      isActive: [isActive !== undefined ? isActive : true],
    };
  }
}
