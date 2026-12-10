import { Validators } from '@angular/forms';
import { EventDetails } from '../../informative/forms/informativeEventDetails';
import { CustomValidators } from '@shared/validators/custom-validators';
import { notBlank } from '@shared/validators/not-blank.validator';

export class ConsumptiveEventDetails extends EventDetails {
  declare vision: string;
  declare message: string;
  declare shortName: string;
  declare website: string;
  declare eventLocalOccurrencesPerYear: string;
  declare fkEconomicSectionId: number;
  declare fkClassificationGroupId: number;
  declare fkCategoryId: number;
  declare isRepeated: boolean;
  declare localEventDateGregorian?: string;
  declare localEventDateHijri?: string
  declare localVersionNumber?: string;
  declare fkcityId?: number;
  declare fkcountryId?: number;
  declare consumptiveLocalPreviousEventLocation: any[];
  declare consumptiveMediaCoverageLevels: any[];

  override buildForm() {
    const form = super.buildForm() as any;
    delete form.productServiceType;

    delete form.informativeMediaCoverageLevels;
    form.vision = [
      this.vision,
      [
        Validators.required,
        // notBlank: whitespace only shows "required" instead of being accepted
        notBlank(
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
        ),
      ],
    ];
    form.message = [
      this.message,
      [
        Validators.required,
        notBlank(
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
        ),
      ],
    ];
    form.shortName = [
      this.shortName,
      [
        Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
        Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
      ],
    ];
    form.website = [this.website, [Validators.required, CustomValidators.pattern('WEBSITE')]];
    form.consumptiveMediaCoverageLevels = [
      this.consumptiveMediaCoverageLevels,
      [Validators.required],
    ];
    form.eventLocalOccurrencesPerYear = [
      this.eventLocalOccurrencesPerYear,
      [Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
    ];

    form.fkEconomicSectionId = [this.fkEconomicSectionId, [Validators.required]];
    form.fkClassificationGroupId = [this.fkClassificationGroupId, [Validators.required]];
    form.fkCategoryId = [this.fkCategoryId, [Validators.required]];
    form.isRepeated = [this.isRepeated ? this.isRepeated : true];
    form.localEventDateGregorian = [this.localEventDateGregorian, []];
    form.localEventDateHijri = [this.localEventDateHijri, []];
    form.localVersionNumber = [this.localVersionNumber, []];
    form.fkcityId = [this.fkcityId, []];
    form.fkcountryId = [this.fkcountryId, []];
    form.consumptiveLocalPreviousEventLocation = [this.consumptiveLocalPreviousEventLocation, []];

    return form;
  }
}
// export class CommercialManagerModal extends EventManagerModal {
//   declare commercialRegisterNumber: string;
//   declare companyName: string;

//   override buildForm() {
//     const form = super.buildForm() as any;

//     delete form.replacementPhoneNumber;
//     delete form.fkEducationLevelId;

//     form.commercialRegisterNumber = [
//       this.commercialRegisterNumber,
//       [Validators.required],
//     ];

//     form.companyName = [
//       this.companyName,
//       [
//         Validators.required,
//         Validators.minLength(3),
//       ],
//     ];

//     return form;
//   }
// }
