import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';

export class LectureSpeaker {
  declare fullNameAr?: string;
  declare fullNameEn?: string;
  declare fkNationalityId?: number;
  declare fkDocumentTypeId?: number;
  declare fkCountryId?: number;
  declare documentNumber?: string;
  declare documentTypeAr?: string;
  declare documentTypeEn?: string;
  declare countryCodeNumber?: string;
  declare nationality?: string;
  declare nationalityAr?: string;
  declare nationalityEn?: string;
  declare countryName?: string;
  declare phoneNumber?: string;
  declare email?: string;
  declare internalSpeakerId?: number;
  declare isExternalSpeaker?: boolean;
  // will deleted in interceptor

  buildForm() {
    const {
      fullNameAr,
      fkNationalityId,
      fkDocumentTypeId,
      fkCountryId,
      countryCodeNumber,
      documentNumber,
      phoneNumber,
      email,
      internalSpeakerId,
      isExternalSpeaker,
      nationality,
      countryName,
      fullNameEn,

      documentTypeAr,
      documentTypeEn,
      nationalityEn,
      nationalityAr,
    } = this;
    return {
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
      fkDocumentTypeId: [fkDocumentTypeId, [Validators.required]],
      fkCountryId: [fkCountryId, [Validators.required]],
      countryCodeNumber: [countryCodeNumber, [Validators.required]],
      documentNumber: [documentNumber, [Validators.required]],
      phoneNumber: [phoneNumber, [Validators.required, ]],
      email: [email, [Validators.required, CustomValidators.pattern('EMAIL')]],
      internalSpeakerId: [internalSpeakerId],
      isExternalSpeaker: [isExternalSpeaker || true],
      nationality: [nationality],
      countryName: [countryName],
      documentTypeAr: [documentTypeAr],
      fullNameEn: [fullNameEn],
      documentTypeEn: [documentTypeEn],
      nationalityEn: [nationalityEn],
      nationalityAr: [nationalityAr],
    };
  }
}
