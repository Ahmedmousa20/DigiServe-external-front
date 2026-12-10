import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';

export class  EntityAccountsSharedMainData {
  declare entityTypeId?: string;
  declare subTypeId?: string;
  declare unionNumber?: string;
  declare commercialActivityType?: string;
  declare sourceOfCommercialLicense?: string;
  declare associationName?: string;
  declare registryStartDate?: string;
  declare registryEndDate?: string;
  declare associationType?: string;
  declare ownerOrExecutiveManagerName?: string;
  declare identityNumber?: string;
  declare promotionalName?: string;
  declare baladyLicenseNumber?: string;
  declare licenseNumber?: string;
  declare licenseAttachmentDocId?: string;

  buildForm() {
    const {
      entityTypeId,
      subTypeId,
      unionNumber,
      commercialActivityType,
      sourceOfCommercialLicense,
      associationName,
      registryStartDate,
      registryEndDate,
      associationType,
      ownerOrExecutiveManagerName,
      identityNumber,
      promotionalName,
      baladyLicenseNumber,
      licenseNumber,
      licenseAttachmentDocId,
    } = this;

    return {
      entityTypeId: [entityTypeId, []],

      subTypeId: [subTypeId, []],

      unionNumber: [
        unionNumber,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
        ],
      ],

      commercialActivityType: [
        commercialActivityType,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      sourceOfCommercialLicense: [
        sourceOfCommercialLicense,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      associationName: [
        associationName,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          
        ],
      ],

      registryStartDate: [
        registryStartDate,
        [Validators.required],
      ],

      registryEndDate: [
        registryEndDate,
        [Validators.required],
      ],

      associationType: [
        associationType,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      ownerOrExecutiveManagerName: [
        ownerOrExecutiveManagerName,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          
        ],
      ],

      identityNumber: [
        identityNumber,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.MAX_DIGITS),
        ],
      ],

      promotionalName: [
        promotionalName,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      baladyLicenseNumber: [
        baladyLicenseNumber,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      licenseNumber: [
        licenseNumber,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      licenseAttachmentDocId: [
        licenseAttachmentDocId,
        [Validators.required],
      ],
    };
  }
}
