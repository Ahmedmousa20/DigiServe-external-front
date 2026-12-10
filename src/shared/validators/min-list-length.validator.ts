import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * For list controls filled through an "add" button (products, sponsors, side events...).
 * Fails with `minListLength` when the value is not a list of at least `min` items.
 * With `enabledBy`, the rule only applies while that sibling control is `true`
 * (e.g. the "has sponsors?" yes/no question).
 * With `satisfiedBy`, a non-blank value in that sibling control satisfies the rule instead
 * (e.g. an "other" free-text entry used in place of the list).
 * Re-validate the list when those sibling controls change.
 */
export function minListLength(min: number, enabledBy?: string, satisfiedBy?: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (enabledBy && control.parent?.get(enabledBy)?.value !== true) return null;
    if (satisfiedBy) {
      const alternative = control.parent?.get(satisfiedBy)?.value;
      if (alternative !== null && alternative !== undefined && String(alternative).trim() !== '') {
        return null;
      }
    }
    const actualLength = Array.isArray(control.value) ? control.value.length : 0;
    return actualLength < min ? { minListLength: { requiredLength: min, actualLength } } : null;
  };
}
