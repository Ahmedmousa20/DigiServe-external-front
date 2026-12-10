import { lengthMatchesSibling } from "@shared/validators/custom-validators";
import { SummitSpeakersParticipantsDataModel } from "./summit-shared-speakers-participants-data";
export class SharedSummitSpeakersParticipantsModel extends SummitSpeakersParticipantsDataModel {
  declare summitExternalSpeaker: any[];
  declare summitInternalSpeaker: any[];
  declare summitParticipatingCountries?: any[];

  override buildForm() {
    const form = super.buildForm() as any;
    form.summitExternalSpeaker = [this.summitExternalSpeaker];
    form.summitInternalSpeaker = [this.summitInternalSpeaker];
    form.summitParticipatingCountries = [
      this.summitParticipatingCountries,
      lengthMatchesSibling('participatingCountriesCountForSpeakerOrSponsor'),
    ];
    return form;
  }
}
