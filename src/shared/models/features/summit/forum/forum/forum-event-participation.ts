import { SharedSummitEventParticipation } from "../../summit-shared-model/summit-shared-event-participation";

export class ForumEventParticipation extends SharedSummitEventParticipation{

  override buildForm() {
    const form = super.buildForm();
    delete (form as any).localExhibitorsCount;
    delete (form as any).internationalExhibitorsCount;
    delete (form as any).totalPlannedAllocatedArea;
    delete (form as any).hasSponsorsAndParticipantsExhibition;
    delete (form as any).exhibitionAssociatedLecturesAndWorkshops;
    delete (form as any).speakersCount;
    return form;
  }
}