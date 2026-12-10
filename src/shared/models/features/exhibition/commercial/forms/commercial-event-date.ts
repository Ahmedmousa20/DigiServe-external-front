import { EventDate } from "../../informative/forms/informativeEventDate";

export class CommercialEventDate extends EventDate {
  declare filesResetOnce ?: boolean;

  override buildForm() {
     const form = super.buildForm() as any;
     form.filesResetOnce = [this.filesResetOnce ? this.filesResetOnce : false];
     return form

  }

}

