import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Fails with `notLessThanLimit` when the control's number is greater than or equal to the limit
 * returned by `getLimit` (read on every check, e.g. a value from another wizard step).
 * Skipped while either value is empty or not a number.
 */
export function lessThanValue(getLimit: () => unknown): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    const limit = getLimit();
    if (value === null || value === undefined || value === '') return null;
    if (limit === null || limit === undefined || limit === '') return null;
    const actual = Number(value);
    const max = Number(limit);
    if (Number.isNaN(actual) || Number.isNaN(max)) return null;
    return actual >= max ? { notLessThanLimit: { limit: max, actual } } : null;
  };
}
