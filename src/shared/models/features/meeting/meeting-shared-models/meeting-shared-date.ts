import { Validators } from "@angular/forms";
import { EventDate } from "@shared/models/features/exhibition/informative/forms/informativeEventDate";

export class SharedMeetingEventDates  {
   declare issueDateGregorian: Date;
  declare dueDateGregorian: Date;
  declare issueAppointment: Date | null;
  declare dueAppointment: Date | null;
  declare issueDateHijri: string;
  declare dueDateHijri: string;
  // THESE WILL BE USED IN THE COMPONENT AND MUST CLEAR IN INTERCEPTOR
  declare filesResetOnce ?: boolean;

 buildForm() {
    const { issueDateGregorian, dueDateGregorian, issueAppointment, dueAppointment,issueDateHijri, dueDateHijri,filesResetOnce } = this;
    return {
      issueDateGregorian: [issueDateGregorian, [Validators.required]],
      dueDateGregorian: [dueDateGregorian, [Validators.required]],
      issueAppointment: [issueAppointment, [Validators.required]],
      dueAppointment: [dueAppointment, [Validators.required]],
      issueDateHijri: [issueDateHijri],
      dueDateHijri: [ dueDateHijri],
      filesResetOnce : [this.filesResetOnce ? this.filesResetOnce : false],

    };
  }

}

