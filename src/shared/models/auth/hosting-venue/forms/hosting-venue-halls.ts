import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';

export class HostingVenueHalls {
  declare halls: any[];
  // will deleted
  declare hallPhotoIds?: any[];

  declare nameAr?: string;
  declare nameEn?: string;
  declare totalArea?: number;
  declare capacity?: number;
  buildForm() {
    const {} = this;
    return {
      halls: [this.halls, []],
      hallPhotoIds: [this.hallPhotoIds, []],
      nameAr: [
        this.nameAr,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      nameEn: [
        this.nameEn,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      totalArea: [this.totalArea, [Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]],
      capacity: [this.capacity, [Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]],
    };
  }
}
