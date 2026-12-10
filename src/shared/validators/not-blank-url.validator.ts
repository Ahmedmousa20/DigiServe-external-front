import { ValidatorFn } from '@angular/forms';
import { CustomValidators } from './custom-validators';
import { notBlank } from './not-blank.validator';

/**
 * For link inputs. Whitespace only counts as an empty value and reports `required`
 * (shown as "this field is required"); any other text must match the URL pattern
 * (`URL` error, shown as an invalid link). An empty value is left to `Validators.required`.
 */
export function notBlankUrl(): ValidatorFn {
  return notBlank(CustomValidators.pattern('URL'));
}
