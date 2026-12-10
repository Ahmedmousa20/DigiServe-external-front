import { Validators } from "@angular/forms";
import { EventAttendance } from "../../informative/forms/informativeEventAttendance";
import { CustomValidators } from "@shared/validators/custom-validators";

export class ConsumptiveEventAttendence  extends EventAttendance {
  declare consumptiveTargetGroups?: any[]
  declare consumptivePaymentMethods?: any[]
    declare attendeesNumber?: number;
    declare consumptiveAttendanceType?: any[]

 override buildForm() {
    const form = super.buildForm() as any;
    delete form.informativePaymentMethods;
    delete form.informativeTargetGroups;
    delete form.localAttendeesNumber;
    delete form.internationalAttendeesNumber;

   form.paymentValue = [this.paymentValue, [Validators.required, Validators.min(1) ,Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]];
    form.consumptiveTargetGroups = [this.consumptiveTargetGroups, [Validators.required]]
    form.consumptivePaymentMethods = [this.consumptivePaymentMethods, [Validators.required]]
        form.attendeesNumber = [this.attendeesNumber , [Validators.required, Validators.min(1)]];
        form.consumptiveAttendanceType = [this.consumptiveAttendanceType, [Validators.required]];

    return form;
 }
}
