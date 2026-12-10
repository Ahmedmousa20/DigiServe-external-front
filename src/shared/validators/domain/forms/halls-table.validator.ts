import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';

/** Sibling control holding "halls allocated for the event / display zones". */
const HALLS_COUNT_CONTROL = 'numberRegions';

/**
 * Put on the control that holds the halls added to the host-venue halls table (an array):
 * - no hall added → `hallsTableEmpty`
 * - halls added but their number differs from `numberRegions` → `hallsNotMatchZones`
 *
 * Skipped while `numberRegions` is disabled (temporary location categories have no halls).
 * A single constant so `hasValidator` keeps it from being added twice when the step remounts.
 * Show the errors with `<app-validation-messages>` bound to the touched table control.
 * The hall dropdown uses a separate control for the selection awaiting addition.
 */
export const hallsTableValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const count = control.parent?.get(HALLS_COUNT_CONTROL);
  if (count?.disabled) return null;

  const hallsCount = Array.isArray(control.value) ? control.value.length : 0;
  if (hallsCount === 0) return { [ValidationErrorKeyEnum.HALLS_TABLE_EMPTY]: true };

  if (!count || count.value === null || count.value === undefined || count.value === '') return null;
  const expected = Number(count.value);
  return expected === hallsCount
    ? null
    : { [ValidationErrorKeyEnum.HALLS_NOT_MATCH_ZONES]: { expected, actual: hallsCount } };
};

/**
 * Adds `hallsTableValidator` to the halls control of a step form and re-checks it whenever
 * `numberRegions` changes. Returns a teardown for ngOnDestroy.
 */
export function bindHallsTableValidator(form: AbstractControl, hallsControlName: string): () => void {
  const halls = form.get(hallsControlName);
  const count = form.get(HALLS_COUNT_CONTROL);
  if (!halls) return () => {};
  if (!halls.hasValidator(hallsTableValidator)) halls.addValidators(hallsTableValidator);
  halls.updateValueAndValidity({ emitEvent: false });
  const sub = count?.valueChanges.subscribe(() => halls.updateValueAndValidity());
  return () => sub?.unsubscribe();
}
