import { Validators } from '@angular/forms';
import { CommercialEventDetails } from '../../exhibition/commercial/forms/commercial-event-details';
import { Service } from '../../workshop/workshop-details';
import { CustomValidators } from '@shared/validators/custom-validators';

export class SharedSummitEventDetails {
  declare nameEn: string;
  declare nameAr: string;
  declare description: string;
  declare descriptionAr: string;
  declare goals: string;
  declare fkServiceId: number;
  declare service?: Service;
  // ----------------

  declare vision: string;
  declare message: string;
  declare shortName: string;
  declare website: string;
  declare topicDescription: string;
  declare eventLocalOccurrencesPerYear: string;
  declare eventUInternationalOccurrencesPerYear: string;
  declare fkEconomicSectionId: number;
  declare fkClassificationGroupId: number;
  declare fkCategoryId: number;
  declare isRepeated: boolean;
  declare localEventDateGregorian?: string;
  declare localEventDateHijri?: string;
  declare internationalEventDateGregorian?: string;
  declare internationalEventDateHijri?: string;
  declare localVersionNumber?: string;
  declare internationalVersionNumber?: string;
  // --------------------
  // will deleted as u need in ur custom model as busniss (if u need it or no ) this base extend from it and in ur custom model delete or add
  declare fkcityId?: number;
  declare fkcountryId?: number;
  declare summitLocalPreviousEventLocation: any[];
  declare summitInternationalPreviousEventLocation: any[];
  declare summitMediaCoverageLevels: any[];
  // ------------
  buildForm() {
    const {
      nameEn,
      nameAr,
      description,
      descriptionAr,
      goals,
      fkServiceId,
      vision,
      message,
      shortName,
      website,
      topicDescription,
      eventLocalOccurrencesPerYear,
      eventUInternationalOccurrencesPerYear,
      fkEconomicSectionId,
      fkClassificationGroupId,
      fkCategoryId,
      isRepeated,
      localEventDateGregorian,
      localEventDateHijri,
      internationalEventDateGregorian,
      internationalEventDateHijri,
      localVersionNumber,
      internationalVersionNumber,
      fkcityId,
      fkcountryId,
      summitLocalPreviousEventLocation,
      summitInternationalPreviousEventLocation,
      summitMediaCoverageLevels,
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
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
          CustomValidators.pattern('WHITE_SPACES'),
        ],
      ],
      descriptionAr: [
        descriptionAr,
        [
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          Validators.required,
          CustomValidators.pattern('AR_NUM'),
          CustomValidators.pattern('WHITE_SPACES'),
        ],
      ],
      goals: [
        goals,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('WHITE_SPACES'),
        ],
      ],
      fkServiceId: [fkServiceId, []],
      vision: [
        vision,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('WHITE_SPACES'),
        ],
      ],
      message: [
        message,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('WHITE_SPACES'),
        ],
      ],
      shortName: [
        shortName,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      website: [website, [Validators.required, CustomValidators.pattern('WEBSITE')]],
      topicDescription: [
        topicDescription,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('WHITE_SPACES'),
        ],
      ],
      summitMediaCoverageLevels: [summitMediaCoverageLevels, [Validators.required]],
      eventLocalOccurrencesPerYear: [
        eventLocalOccurrencesPerYear,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      eventUInternationalOccurrencesPerYear: [
        eventUInternationalOccurrencesPerYear,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      fkEconomicSectionId: [fkEconomicSectionId, [Validators.required]],
      fkClassificationGroupId: [fkClassificationGroupId, [Validators.required]],
      fkCategoryId: [fkCategoryId, [Validators.required]],
      isRepeated: [isRepeated ? isRepeated : true],
      localEventDateGregorian: [localEventDateGregorian, []],
      localEventDateHijri: [localEventDateHijri, []],
      internationalEventDateGregorian: [internationalEventDateGregorian, []],
      internationalEventDateHijri: [internationalEventDateHijri, []],
      localVersionNumber: [localVersionNumber, []],
      internationalVersionNumber: [internationalVersionNumber, []],
      fkcityId: [fkcityId, []],
      fkcountryId: [fkcountryId, []],
      summitLocalPreviousEventLocation: [summitLocalPreviousEventLocation, []],
      summitInternationalPreviousEventLocation: [summitInternationalPreviousEventLocation, []],
    };
  }
}
