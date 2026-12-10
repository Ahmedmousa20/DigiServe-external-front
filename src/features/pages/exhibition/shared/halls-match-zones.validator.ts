import { AbstractControl, ValidatorFn } from '@angular/forms';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { bindHallsTableValidator } from '@shared/validators';

/**
 * Put `hallsTableValidator` on the `halls` control of an exhibition host-venue step (empty table /
 * halls count ≠ display zones) and keep it in sync with the zones count. Returns a teardown.
 * The errors show under the halls dropdown when the submit check touches the control.
 */
export function bindHallsMatchZones(form: AbstractControl, attendeeCount: number): () => void {
  const unbindTable = bindHallsTableValidator(form, 'halls');
  const halls = form.get('halls');
  if (!halls) return unbindTable;

  const validateCapacity: ValidatorFn = ({ value }) => {
    if (form.get('numberRegions')?.disabled || !Array.isArray(value) || value.length === 0) {
      return null;
    }
    const capacity = value.reduce((total, hall) => total + (Number(hall?.capacity) || 0), 0);
    return capacity < attendeeCount
      ? { [ValidationErrorKeyEnum.INSUFFICIENT_HALL_CAPACITY]: true }
      : null;
  };
  halls.addValidators(validateCapacity);
  halls.updateValueAndValidity({ emitEvent: false });

  return () => {
    unbindTable();
    halls.removeValidators(validateCapacity);
    halls.updateValueAndValidity({ emitEvent: false });
  };
}

/** Re-run the check after the location category toggles `numberRegions` enabled/disabled. */
export function revalidateHalls(form: AbstractControl): void {
  form.get('halls')?.updateValueAndValidity();
}

/**
 * Recheck a hall count mismatch during submission and reveal the message under the halls dropdown.
 */
export function checkHallsMatchZones(form: AbstractControl): boolean {
  const halls = form.get('halls');
  if (!halls) return true;
  halls.updateValueAndValidity();
  if (!halls.hasError(ValidationErrorKeyEnum.HALLS_NOT_MATCH_ZONES)) return true;
  halls.markAsTouched();
  return false;
}
