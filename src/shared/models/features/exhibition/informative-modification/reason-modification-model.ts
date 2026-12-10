import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { EDIT_REQUEST_REASON_VALIDATOR } from '@shared/validators/edit-request-reason.validator';

export class ReasonModificationModel {
  declare editReason: string;
  declare notes?: string;

  buildForm() {
    const { editReason, notes } = this;
    return {
      editReason: [editReason, EDIT_REQUEST_REASON_VALIDATOR],
      notes: [
        notes,
        [
          Validators.maxLength(CustomValidators.defaultLengths.NOTES),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
    };
  }
}
