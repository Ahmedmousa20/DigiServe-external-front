import { Validators } from "@angular/forms";
import { EventDate } from "@shared/models/features/exhibition/informative/forms/informativeEventDate";

export class SharedSummitEventDates  {
   declare issueDateGregorian: Date;
  declare dueDateGregorian: Date;
  declare timeFrom: Date | null;
  declare timeTo: Date | null;
  declare issueDateHijri: string;
  declare dueDateHijri: string;
  // THESE WILL BE USED IN THE COMPONENT AND MUST CLEAR IN INTERCEPTOR
  declare filesResetOnce ?: boolean;

 buildForm() {
    const { issueDateGregorian, dueDateGregorian, timeFrom, timeTo,issueDateHijri, dueDateHijri,filesResetOnce } = this;
    return {
      issueDateGregorian: [issueDateGregorian, [Validators.required]],
      dueDateGregorian: [dueDateGregorian, [Validators.required]],
      timeFrom: [timeFrom, [Validators.required]],
      timeTo: [timeTo, [Validators.required]],
      issueDateHijri: [issueDateHijri],
      dueDateHijri: [ dueDateHijri],
      filesResetOnce : [this.filesResetOnce ? this.filesResetOnce : false],

    };
  }

}

