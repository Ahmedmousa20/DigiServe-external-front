import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

/**
 * Whitespace only counts as an empty value: reports `required` (shown as "this field is
 * required"), the same error `Validators.required` gives for an empty value. Empty values are
 * left to `Validators.required`, so the field stays optional when that one is not set.
 *
 * `rules` (min/max length, patterns...) run only on non-blank values, so whitespace shows the
 * single "required" message instead of also failing them.
 */
export function notBlank(...rules: ValidatorFn[]): ValidatorFn {
  const otherRules = Validators.compose(rules);
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value === 'string' && value.length > 0 && value.trim().length === 0) {
      return { required: true };
    }
    return otherRules ? otherRules(control) : null;
  };
}
