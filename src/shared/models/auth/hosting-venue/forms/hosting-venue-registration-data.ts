import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';

export class HostingVenueRegistrationData {
  /** ملكية المنشأة: OWNER_SHIP_OF_THE_ESTABLISHMENT_ENUM (private / governmental). */
  declare fkOwnershipId?: number | null;
  /** الرقم الموحد للمنشأة, from the commercial-register inquiry (private venues only). */
  declare unionNumber?: string | null;
  declare nameAr?: string;
  declare nameEn?: string;
  declare commercialActivityType?: string;
  declare sourceOfCommercialLicense?: string;
  declare ceoNameAr?: string;
  declare ceoNameEn?: string;
  declare ssn?: string;
  declare issueDate?: string;
  declare dueDate?: string;
  declare promotionalName?: string;
  declare fkTypeId?: string;
  declare fkCategoryId?: string;
  declare fkSubCategoryId?: string;
  declare totalArea?: number ;
  declare totalReceptionArea?: number;
  declare numberParkingSpaces?: number;
  declare bioAr?: string;
  declare bioEn?: string;
  declare marketingDocId?: string;
  declare ownershipCertificateDocId?: string;
  declare myCountryLicenseNumber?: string;
  declare myCountryLicenseDocId?: string;
  declare safetyLicenseNumber?: string;
  declare safetyLicenseDocId?: string;
  declare touristLicenseNumber?: string;
  declare touristLicenseDocId?: string;
  declare tourismDueDate?: string;
  declare totalRantedArea?: number;
  declare roomsCount?: number;
  declare starsCount?: number;
  declare entityTypeId?: string;
  buildForm() {
    const {
      fkOwnershipId,
      unionNumber,
      nameAr,
      nameEn,
      commercialActivityType,
      sourceOfCommercialLicense,
      ceoNameAr,
      ceoNameEn,
      ssn,
      issueDate,
      dueDate,
      promotionalName,
      fkTypeId,
      fkCategoryId,
      fkSubCategoryId,
      totalArea,
      totalReceptionArea,
      numberParkingSpaces,
      bioAr,
      bioEn,
      marketingDocId,
      ownershipCertificateDocId,
      myCountryLicenseNumber,
      myCountryLicenseDocId,
      safetyLicenseNumber,
      safetyLicenseDocId,
      touristLicenseNumber,
      touristLicenseDocId,
      tourismDueDate,
      totalRantedArea,
      roomsCount,
      starsCount,
    } = this;
    return {
      fkOwnershipId: [fkOwnershipId ?? null, []],
      unionNumber: [unionNumber ?? null, []],
      nameAr: [
        nameAr,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      nameEn: [
        nameEn,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      commercialActivityType: [
        commercialActivityType,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          ,
        ],
      ],
      sourceOfCommercialLicense: [
        sourceOfCommercialLicense,
        [
          // Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          ,
        ],
      ],
      ceoNameAr: [
        ceoNameAr,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      ceoNameEn: [ceoNameEn, []],
      ssn: [ssn, []],
      issueDate: [issueDate, []],
      dueDate: [dueDate, []],
      promotionalName: [
        promotionalName,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      fkTypeId: [fkTypeId, [Validators.required]],
      fkCategoryId: [fkCategoryId, [Validators.required]],
      fkSubCategoryId: [fkSubCategoryId, [Validators.required]],
      totalArea: [totalArea, [Validators.required]],
      totalReceptionArea: [
        totalReceptionArea,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      numberParkingSpaces: [
        numberParkingSpaces,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      bioAr: [
        bioAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      bioEn: [
        bioEn,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      marketingDocId: [marketingDocId, []],
      ownershipCertificateDocId: [ownershipCertificateDocId, [Validators.required]],
      myCountryLicenseNumber: [
        myCountryLicenseNumber,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      myCountryLicenseDocId: [myCountryLicenseDocId, [Validators.required]],
      safetyLicenseNumber: [
        safetyLicenseNumber,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      safetyLicenseDocId: [safetyLicenseDocId, [Validators.required]],
      touristLicenseNumber: [
        touristLicenseNumber,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      touristLicenseDocId: [touristLicenseDocId],
      // label hotels
      tourismDueDate: [tourismDueDate, []],
      totalRantedArea: [totalRantedArea, []],
      roomsCount: [roomsCount, []],
      starsCount: [starsCount, []],
      // -----------
      entityTypeId: [this.entityTypeId, []],
    };
  }
}
