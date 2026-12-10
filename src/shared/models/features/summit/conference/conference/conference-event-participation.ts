import { Validators } from "@angular/forms";
import { SharedSummitEventParticipation } from "../../summit-shared-model/summit-shared-event-participation";

export class ConferenceEventParticipation extends SharedSummitEventParticipation {

  override buildForm() {
    const form = super.buildForm();
    delete (form as any).localExhibitorsCount;
    delete (form as any).internationalExhibitorsCount;
    delete (form as any).totalPlannedAllocatedArea;
    delete (form as any).hasSponsorsAndParticipantsExhibition;
    delete (form as any).exhibitionAssociatedLecturesAndWorkshops;
    delete (form as any).speakersCount;

    form.localParticipantsCount = [form.localParticipantsCount[0], [Validators.min(1)]];
    return form;
  }
}