import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';
import { notBlank } from '@shared/validators/not-blank.validator';
import { Service } from '@shared/models/features/Master/Service/service';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class EventDetails {
  declare nameEn: string;
  declare nameAr: string;
  declare description: string;
  declare descriptionAr: string;
  declare goals: string;
  declare productServiceType: any[];
  declare typeOfProduct: string;
  declare fkServiceId: number;
  declare service?: Service;
  declare informativeMediaCoverageLevels?: any[];

  buildForm() {
    const {
      nameEn,
      nameAr,
      description,
      descriptionAr,
      goals,
      productServiceType,
      typeOfProduct,
      fkServiceId,
      informativeMediaCoverageLevels,
    } = this;
    return {
      nameEn: [
        nameEn,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      nameAr: [
        nameAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      description: [
        description,
        [
          Validators.required,
          // notBlank: whitespace only shows "required" instead of being accepted
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.DESC),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
            CustomValidators.pattern('ENG_NUM')
          ),
        ],
      ],
      descriptionAr: [
        descriptionAr,
        [
          Validators.required,
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.DESC),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
            CustomValidators.pattern('AR_NUM')
          ),
        ],
      ],
      goals: [
        goals,
        [
          Validators.required,
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
          ),
        ],
      ],
      productServiceType: [productServiceType, Validators.required],
      fkServiceId: [fkServiceId, []],
      informativeMediaCoverageLevels: [informativeMediaCoverageLevels],
      // typeOfProduct: [typeOfProduct, [Validators.required]],
    };
  }
}
