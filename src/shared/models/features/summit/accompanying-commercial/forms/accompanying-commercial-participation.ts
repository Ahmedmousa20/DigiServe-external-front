import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";
import { SharedSummitEventParticipation } from "../../summit-shared-model/summit-shared-event-participation";

export class AccompanyingCommercialParticipation  extends SharedSummitEventParticipation {

 override buildForm() {
    const form = super.buildForm() as any;
    delete form.speakersCount;
    delete form.exhibitionAssociatedLecturesAndWorkshops;
    delete form.hasAccompanyingExhibition;
    // Participants (exhibitors) section is mandatory for this service; the backend rejects empty
    // counts, so make them required here too so the stepper flags them on submit.
    form.internationalParticipantsCount = [
      this.internationalParticipantsCount,
      [Validators.required, Validators.min(1)],
    ];
    form.localParticipantsCount = [
      this.localParticipantsCount,
      [Validators.required, Validators.min(1)],
    ];
    form.amountOfRentedSpaceForParticipants = [
      this.amountOfRentedSpaceForParticipants,
      [
        Validators.required,
        CustomValidators.pattern('MIN_NUM_1_9'),
        Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),
      ],
    ];
    return form;
 }
}
