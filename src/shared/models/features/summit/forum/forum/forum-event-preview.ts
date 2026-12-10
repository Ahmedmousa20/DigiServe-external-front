import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { InterceptModel } from 'cast-response';

// @InterceptModel({ send, receive })
export class ForumEventPreview {
  declare internationalParticipantsCount: number;
  declare localParticipantsCount: number;
  declare hasEventSponsors?: boolean;
  declare hasAccompanyingEvents?: boolean;
  declare otherTargetEntity: string;
  declare hasAssociatedLecturesOrWorkshops?: boolean;
  declare speakersCount?: number;
  declare exhibitionAssociatedLecturesAndWorkshops?: string;
  declare ForumProduct: any[]
  declare ForumSideEvent: any[]
  declare ForumSponsors: any[]
  declare ForumTargetEntities: any[]

  buildForm() {
    const {
      internationalParticipantsCount,
      localParticipantsCount,
      hasEventSponsors,
      hasAccompanyingEvents,
      otherTargetEntity,
      hasAssociatedLecturesOrWorkshops,
      speakersCount,
      exhibitionAssociatedLecturesAndWorkshops,
      ForumProduct,
      ForumSideEvent,
      ForumSponsors,
      ForumTargetEntities
    } = this;

    return {
      internationalParticipantsCount: [
        internationalParticipantsCount,
        [Validators.required, Validators.min(0)],
      ],
      localParticipantsCount: [
        localParticipantsCount,
        [Validators.required, Validators.min(0)],
      ],
      hasEventSponsors: [hasEventSponsors ? hasEventSponsors : true],
      hasAccompanyingEvents: [hasAccompanyingEvents ? hasAccompanyingEvents : true],
      otherTargetEntity: [
        otherTargetEntity,
        [Validators.required, ],
      ],
      hasAssociatedLecturesOrWorkshops: [hasAssociatedLecturesOrWorkshops ? hasAssociatedLecturesOrWorkshops : true],
      speakersCount: [speakersCount, [ Validators.required]],
      exhibitionAssociatedLecturesAndWorkshops: [
        exhibitionAssociatedLecturesAndWorkshops,
        [
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          Validators.required
        ],
      ],
      ForumProduct: [ForumProduct],
      ForumSideEvent: [ForumSideEvent],
      ForumSponsors: [ForumSponsors],
      ForumTargetEntities: [ForumTargetEntities],
    };
  }
}
