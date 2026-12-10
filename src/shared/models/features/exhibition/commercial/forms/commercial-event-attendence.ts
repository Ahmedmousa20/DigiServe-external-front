import { Validators } from "@angular/forms";
import { EventAttendance } from "../../informative/forms/informativeEventAttendance";
import { CustomValidators } from "@shared/validators/custom-validators";

export class CommercialEventAttendence  extends EventAttendance {
  declare commercialTargetGroups?: any[]
  declare localMenAttendeesNumber?: number;
  declare internationalMenAttendeesNumber?: number;
  declare localWomenAttendeesNumber?: number;
  declare internationalWomenAttendeesNumber?: number;
 override buildForm() {
    const form = super.buildForm() as any;
    delete form.informativePaymentMethods;
    delete form.otherPaymentMethod;
    delete form.informativeTargetGroups;
   form.paymentValue = [this.paymentValue, [Validators.required, Validators.min(1) ,Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]];
    form.commercialTargetGroups = [this.commercialTargetGroups, [Validators.required]]
    form.localMenAttendeesNumber = [this.localMenAttendeesNumber, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]];
    form.internationalMenAttendeesNumber = [this.internationalMenAttendeesNumber, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]];
    form.localWomenAttendeesNumber = [this.localWomenAttendeesNumber, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]];
    form.internationalWomenAttendeesNumber = [this.internationalWomenAttendeesNumber, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]];
    return form;
 }
}
