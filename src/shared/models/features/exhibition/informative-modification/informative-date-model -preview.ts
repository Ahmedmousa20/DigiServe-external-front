import { Validators } from "@angular/forms";

export class InformativePreviewDateModel {
  //  Group 3: event-date
  declare issueDateGregorian: Date | any;
  declare dueDateGregorian: Date | any;
  declare timeFrom: Date | any;
  declare timeTo: Date | any;
  declare issueDateHijri: string;
  declare dueDateHijri: string;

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
