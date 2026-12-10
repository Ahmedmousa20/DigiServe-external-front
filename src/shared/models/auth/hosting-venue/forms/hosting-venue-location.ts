import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";

export class HostingVenueLocation {
  declare buildingNumber?: string;
  declare postalCode?: string;
  declare street?: string;
  declare fkCityId?: string;
  declare subNumber?: string;
  declare shortAddress?: string;
  declare destrict?: string;
  buildForm() {
    const { buildingNumber, postalCode, street, fkCityId, subNumber, shortAddress , destrict} = this;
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
      fkCityId: [
        fkCityId,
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
      destrict: [
        destrict,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
    };
  }
}
