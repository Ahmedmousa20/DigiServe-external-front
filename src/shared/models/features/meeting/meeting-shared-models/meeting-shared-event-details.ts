import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';

export class SharedMeetingEventDetails {
  // meetingRequestDataModel
  declare nameEn: string;
  declare nameAr: string;
  declare shortName: string | null;
  // Time properties moved to licenseType model

  buildForm() {
    const { nameEn, nameAr, shortName } = this;

    return {
      // Backend field names (exact match with JSON)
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
          Validators.maxLength(CustomValidators.defaultLengths.MAX_length),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      shortName: [
        shortName,
        [
          Validators.maxLength(CustomValidators.defaultLengths.MAX_length),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
    };
  }
}
