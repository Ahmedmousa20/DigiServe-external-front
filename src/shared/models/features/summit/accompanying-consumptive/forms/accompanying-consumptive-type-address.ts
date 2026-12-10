import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";
import { SharedSummitEventParticipation } from "../../summit-shared-model/summit-shared-event-participation";
import { SharedSummitEventDates } from "../../summit-shared-model/summit-shared-event-dates";
import { SharedSummitEventDetails } from "../../summit-shared-model/summit-shared-event-details";

export class AccompanyingConsumptiveTypeAddress  extends SharedSummitEventDetails {


 override buildForm() {
    const form = super.buildForm() as any;
    delete form.eventUInternationalOccurrencesPerYear;
    // Short name is optional for this service: keep the length rules, drop "required".
    form.shortName = [
      this.shortName,
      [
        Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
        Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
      ],
    ];
    return form;
 }
}
