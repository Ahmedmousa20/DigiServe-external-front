import { Validators } from '@angular/forms';
import { notBlank } from './not-blank.validator';

export const EDIT_REQUEST_REASON_VALIDATOR = notBlank(
  Validators.required,
  Validators.minLength(3),
  Validators.maxLength(250)
);
