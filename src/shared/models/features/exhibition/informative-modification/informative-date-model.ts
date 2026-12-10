import { Validators } from '@angular/forms';

export class InformativeDateModel {
  //  Group 3: event-date
  declare issueDateGregorian?: Date | null;
  declare dueDateGregorian?: Date | null;
  declare timeFrom: Date | null;
  declare timeTo: Date | null;
  declare issueDateHijri?: string;
  declare dueDateHijri?: string;

  buildForm() {
    const { issueDateGregorian, dueDateGregorian, timeFrom, timeTo, issueDateHijri, dueDateHijri } =
      this;
    return {
      issueDateGregorian: [issueDateGregorian, [Validators.required]],
      dueDateGregorian: [dueDateGregorian, [Validators.required]],
      timeFrom: [timeFrom, [Validators.required]],
      timeTo: [timeTo, [Validators.required]],
      issueDateHijri: [issueDateHijri],
      dueDateHijri: [dueDateHijri],
    };
  }
}
