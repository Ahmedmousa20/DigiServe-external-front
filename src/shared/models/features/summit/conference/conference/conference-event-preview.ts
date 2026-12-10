import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { InterceptModel } from 'cast-response';

// @InterceptModel({ send, receive })
export class ConferenceEventPreview {
  declare internationalParticipantsCount: number;
  declare localParticipantsCount: number;
  declare hasEventSponsors?: boolean;
  declare hasAccompanyingEvents?: boolean;
  declare otherTargetEntity: string;
  declare hasAssociatedLecturesOrWorkshops?: boolean;
  declare speakersCount?: number;
  declare exhibitionAssociatedLecturesAndWorkshops?: string;
  declare conferenceSideEvent: any[]
  declare conferenceSponsors: any[]
  declare conferenceTargetEntities: any[]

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
      conferenceSideEvent,
      conferenceSponsors,
      conferenceTargetEntities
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
      conferenceSideEvent: [conferenceSideEvent],
      conferenceSponsors: [conferenceSponsors],
      conferenceTargetEntities: [conferenceTargetEntities],
    };
  }
}
