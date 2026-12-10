import { Validators } from "@angular/forms";

export class SummitSpeakersParticipantsDataModel {

  declare localMaleSpeakersCount?: number | null;

  declare internationalMaleSpeakersCount?: number | null;

  declare localFemaleSpeakersCount?: number | null;

  declare internationalFemaleSpeakersCount?: number | null;

  declare participatingCountriesCountForSpeakerOrSponsor?: number | null;

  declare hasRegisteredAuthoritySpeakers?: boolean | null;

  declare hasExternalSpeakers?: boolean | null;

  declare externalSpeakersDocId?: string | null;

  buildForm() {
    const {
      localMaleSpeakersCount,
      localFemaleSpeakersCount,
      internationalMaleSpeakersCount,
      internationalFemaleSpeakersCount,
      participatingCountriesCountForSpeakerOrSponsor,
      hasRegisteredAuthoritySpeakers,
      hasExternalSpeakers,
      externalSpeakersDocId
    } = this;

    return {
      localMaleSpeakersCount: [localMaleSpeakersCount, Validators.required],
      localFemaleSpeakersCount: [localFemaleSpeakersCount, Validators.required],
      internationalMaleSpeakersCount: [internationalMaleSpeakersCount, Validators.required],
      internationalFemaleSpeakersCount: [internationalFemaleSpeakersCount, Validators.required],
      participatingCountriesCountForSpeakerOrSponsor: [participatingCountriesCountForSpeakerOrSponsor, Validators.required],
      hasRegisteredAuthoritySpeakers: [hasRegisteredAuthoritySpeakers ? hasRegisteredAuthoritySpeakers : false],
      hasExternalSpeakers: [hasExternalSpeakers ? hasExternalSpeakers : false],
      externalSpeakersDocId: [externalSpeakersDocId, Validators.required],

    };
  }
}
