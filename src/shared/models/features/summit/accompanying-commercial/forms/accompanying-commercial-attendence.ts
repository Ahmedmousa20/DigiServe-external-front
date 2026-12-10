import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";
import { SharedSummitEventParticipation } from "../../summit-shared-model/summit-shared-event-participation";
import { SharedSummitEventAttendence } from "../../summit-shared-model/summit-shared-event-attendence";

export class AccompanyingCommercialAttendence  extends SharedSummitEventAttendence {

 override buildForm() {
    const form = super.buildForm() as any;
      delete form.otherPaymentMethod;
    delete form.summitPaymentMethods;
    return form;
 }
}
