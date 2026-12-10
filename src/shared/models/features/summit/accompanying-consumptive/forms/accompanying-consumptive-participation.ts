import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";
import { SharedSummitEventParticipation } from "../../summit-shared-model/summit-shared-event-participation";

export class AccompanyingConsumptiveParticipation  extends SharedSummitEventParticipation {
  declare accompanyingConsumptiveProducts?: any[];
  declare otherProduct?: string;

 override buildForm() {
    const form = super.buildForm() as any;
    delete form.speakersCount;
    delete form.exhibitionAssociatedLecturesAndWorkshops;
    delete form.hasAccompanyingExhibition;
    delete form.accompanyingCommercialProducts;
    form.accompanyingConsumptiveProducts = [this.accompanyingConsumptiveProducts];
    form.otherProduct = [this.otherProduct];
    // Participants (exhibitors) section is mandatory for this service (marked * in the step);
    // make it required here so the stepper flags empty fields on submit instead of the backend
    // rejecting the request silently.
    form.internationalParticipantsCount = [
      this.internationalParticipantsCount,
      [Validators.required, Validators.min(0)],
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
