import { Validators } from '@angular/forms';
import { notBlank } from '@shared/validators/not-blank.validator';
import { EventAttendance } from '@shared/models/features/exhibition/informative/forms/informativeEventAttendance';
import { CustomValidators } from '@shared/validators/custom-validators';

export class SharedSummitEventAttendence {
  declare localAttendeesNumber: number;
  declare internationalAttendeesNumber: number;
  declare summitTargetGroups?: any[];
  declare groupName: string;
  declare paymentValue: string;
  // declare summitPaymentMethods?: any[];
  // declare otherPaymentMethod?: string;
  declare hasFees: boolean;
   declare commercialTargetGroups?: any[]
  declare localMenAttendeesNumber?: number;
  declare internationalMenAttendeesNumber?: number;
  declare localWomenAttendeesNumber?: number;
  declare internationalWomenAttendeesNumber?: number;
  buildForm() {
    const {
      localAttendeesNumber,
      internationalAttendeesNumber,
      summitTargetGroups,
      groupName,
      paymentValue,
      // summitPaymentMethods,
      // otherPaymentMethod,
      hasFees,
    } = this;

    return {
      localAttendeesNumber: [
        localAttendeesNumber,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS) , Validators.min(1) ],
      ],
      internationalAttendeesNumber: [
        internationalAttendeesNumber,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      summitTargetGroups: [summitTargetGroups, [Validators.required]],
      groupName: [groupName, [notBlank()]],
      paymentValue: [paymentValue, [Validators.min(0)]],
      // summitPaymentMethods: [summitPaymentMethods, [Validators.required]],
      // otherPaymentMethod: [otherPaymentMethod, [Validators.required]],
      hasFees: [hasFees ? hasFees : true],
       localMenAttendeesNumber : [this.localMenAttendeesNumber, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),]],
    internationalMenAttendeesNumber : [this.internationalMenAttendeesNumber, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS), ]],
    localWomenAttendeesNumber : [this.localWomenAttendeesNumber, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS), ]],
    internationalWomenAttendeesNumber : [this.internationalWomenAttendeesNumber, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),]],
    };
  }
}
