import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";

export class EntityAccountsSharedLocation {
  declare buildingNumber?: string;
  declare postalCode?: string;
  declare street?: string;
  declare city?: string;
  declare subNumber?: string;
  declare shortAddress?: string;
  declare district?: string;
  buildForm() {
    const { buildingNumber, postalCode, street, city, subNumber, shortAddress , district} = this;
    return {
        buildingNumber: [
        buildingNumber,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          // Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      postalCode: [
        postalCode,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      street: [
        street,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      city: [
        city,
        [
          Validators.required,
        ],
      ],
      subNumber: [
        subNumber,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      shortAddress: [
        shortAddress,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      district: [
        district,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
    };
  }
}
