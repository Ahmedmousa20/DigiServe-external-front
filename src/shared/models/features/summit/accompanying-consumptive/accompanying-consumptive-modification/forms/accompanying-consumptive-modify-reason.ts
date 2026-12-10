import { EDIT_REQUEST_REASON_VALIDATOR } from '@shared/validators/edit-request-reason.validator';

export class AccompanyingConsumptiveModifyReason {
  //  Group 3: event-date
  declare editReason: string;

  buildForm() {
    const { editReason } = this;
    return {
      editReason: [editReason, EDIT_REQUEST_REASON_VALIDATOR],
    };
  }
}
