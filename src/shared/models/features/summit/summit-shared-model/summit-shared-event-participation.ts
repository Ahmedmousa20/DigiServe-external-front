import { Validators } from '@angular/forms';
import { notBlank } from '@shared/validators/not-blank.validator';
import { CustomValidators } from '@shared/validators/custom-validators';

export class  SharedSummitEventParticipation {
  declare hasAccompanyingExhibition?: boolean;
  declare internationalParticipantsCount: number;
  declare localParticipantsCount: number;
  declare amountOfRentedSpaceForParticipants: number;
  //------------------
  declare hasEventSponsors?: boolean;
  //------------------
  declare hasAccompanyingEvents?: boolean;
  declare otherTargetEntity: string;
  // declare hasAssociatedLecturesOrWorkshops?: boolean;
  declare speakersCount?: number;
  declare exhibitionAssociatedLecturesAndWorkshops?: string;
  declare accompanyingCommercialProducts?: any[];
  declare summitSideEvent: any[];
  declare summitSponsors: any[];
  declare summitTargetEntities: any[];

  // ---------- will be deleted according service
  declare hasSponsorsAndParticipantsExhibition: boolean;

  /// <summary>
  /// عدد الجهات العارضة داخل المملكة
  /// </summary>
  declare localExhibitorsCount: number;

  /// <summary>
  /// عدد الجهات العارضة خارج المملكة
  /// </summary>
  declare internationalExhibitorsCount: number;

  /// <summary>
  /// المساحة الإجمالية المخطط تأجيرها للرعاة والمشاركين والداعمين
  /// </summary>
  declare totalPlannedAllocatedArea: number;

  buildForm() {
    const {
      internationalParticipantsCount,
      localParticipantsCount,
      hasEventSponsors,
      hasAccompanyingEvents,
      hasAccompanyingExhibition,
      otherTargetEntity,
      // hasAssociatedLecturesOrWorkshops,
      speakersCount,
      exhibitionAssociatedLecturesAndWorkshops,
      accompanyingCommercialProducts: accompanyingCommercialProducts,
      summitSideEvent,
      summitSponsors,
      summitTargetEntities,
      amountOfRentedSpaceForParticipants,
      hasSponsorsAndParticipantsExhibition,
      localExhibitorsCount,
      internationalExhibitorsCount,
      totalPlannedAllocatedArea,
    } = this;

    return {
      hasAccompanyingExhibition: [
        hasAccompanyingExhibition ? hasAccompanyingExhibition : true,
        [Validators.required],
      ],
      internationalParticipantsCount: [internationalParticipantsCount, [Validators.min(0)]],
      localParticipantsCount: [localParticipantsCount, [Validators.min(0)]],
      amountOfRentedSpaceForParticipants: [
        amountOfRentedSpaceForParticipants,
        [
          CustomValidators.pattern('MIN_NUM_1_9'),
          Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),
        ],
      ],
      hasEventSponsors: [hasEventSponsors ? hasEventSponsors : true, [Validators.required]],
      hasAccompanyingEvents: [
        hasAccompanyingEvents ? hasAccompanyingEvents : true,
        [Validators.required],
      ],
      otherTargetEntity: [otherTargetEntity, [Validators.required, notBlank()]],
      hasSponsorsAndParticipantsExhibition: [
        hasSponsorsAndParticipantsExhibition ? hasSponsorsAndParticipantsExhibition : true,
      ],
      localExhibitorsCount: [
        localExhibitorsCount,
        [
          CustomValidators.pattern('MIN_NUM_1_9'),
          Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),
          Validators.required,
        ],
      ],
      internationalExhibitorsCount: [
        internationalExhibitorsCount,
        [
          CustomValidators.pattern('ENG_NUMMBER_ONLY'),
          Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),
          Validators.required,
        ],
      ],
      totalPlannedAllocatedArea: [
        totalPlannedAllocatedArea,
        [
          CustomValidators.pattern('MIN_NUM_1_9'),
          Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),
          Validators.required,
        ],
      ],
      // hasAssociatedLecturesOrWorkshops: [hasAssociatedLecturesOrWorkshops ? hasAssociatedLecturesOrWorkshops : true],
      speakersCount: [speakersCount, [Validators.required]],
      exhibitionAssociatedLecturesAndWorkshops: [
        exhibitionAssociatedLecturesAndWorkshops,
        [
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          Validators.required,
        ],
      ],
      accompanyingCommercialProducts: [accompanyingCommercialProducts],
      summitSideEvent: [summitSideEvent],
      summitSponsors: [summitSponsors],
      summitTargetEntities: [summitTargetEntities],
    };
  }
}
