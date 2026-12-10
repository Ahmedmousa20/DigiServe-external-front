import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class EventManagerModal {

  // Group 4: subgroup (modal popup personal-info)
  declare fkDocumentTypeId: string;
  declare documentNumber: string;
  declare fullNameAr: string;
  declare fkNationalityId: string;
  declare fkGanderId: string;
  declare phoneNumber: string;
  declare replacementPhoneNumber: string;
  declare email: string;
  declare fkEducationLevelId: string;
  declare fullNameEn: string;
  //-------------------------------------

  buildForm() {
    const {
      fkDocumentTypeId,
      documentNumber,
      fullNameAr,
      fkNationalityId,
      fkGanderId,
      phoneNumber,
      replacementPhoneNumber,
      email,
      fkEducationLevelId,
      fullNameEn,
    } = this;

    return {
      fkDocumentTypeId: [fkDocumentTypeId, [Validators.required]],
      documentNumber: [
        documentNumber,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          // CustomValidators.pattern('AR_NUM'),
        ],
      ],
      fullNameAr: [
        fullNameAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      fkNationalityId: [fkNationalityId, [Validators.required]],
      fkGanderId: [fkGanderId, [Validators.required]],
      phoneNumber: [
        phoneNumber,
        [Validators.required],
      ],
      replacementPhoneNumber: [
        replacementPhoneNumber,
        [Validators.required],
      ],
      email: [email, [Validators.required, CustomValidators.pattern('EMAIL')]],
      fkEducationLevelId: [fkEducationLevelId, [Validators.required]],
      fullNameEn: [
        fullNameEn,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
    };
  }
}

