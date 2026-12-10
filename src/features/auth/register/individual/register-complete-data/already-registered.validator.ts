import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { catchError, map, Observable, of, switchMap, timer } from 'rxjs';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { AuthService } from '@core/services/auth/auth.service';
import {
  RegisterAvailabilityRequest,
  RegisterAvailabilityResult,
} from '@shared/models/auth/register-availability';

const DEBOUNCE_MS = 400;

/**
 * Flags a value that already belongs to a registered account, as the user types.
 *
 * Angular only runs async validators once every sync validator on the control passes, so the
 * server is asked only about well-formed input; `toRequest` can return null to skip the check
 * for rules that live outside the form validators. Each keystroke unsubscribes the pending run,
 * which is what turns the timer into a debounce.
 */
export function alreadyRegisteredValidator(
  authService: AuthService,
  errorKey: ValidationErrorKeyEnum,
  resultField: keyof RegisterAvailabilityResult,
  toRequest: (value: string) => RegisterAvailabilityRequest | null
): AsyncValidatorFn {
  // The register forms re-validate on every store sync, not just when this control changes,
  // so remember the last answer instead of asking the server again for the same value.
  let last: { key: string; registered: boolean } | null = null;

  const toErrors = (control: AbstractControl, registered: boolean): ValidationErrors | null => {
    if (!registered) return null;
    // Validation messages only render for touched controls; this one must show while typing.
    control.markAsTouched();
    return { [errorKey]: true };
  };

  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value = (control.value ?? '').toString().trim();
    const request = value ? toRequest(value) : null;
    if (!request) return of(null);

    const key = JSON.stringify(request);
    if (last?.key === key) return of(toErrors(control, last.registered));

    return timer(DEBOUNCE_MS).pipe(
      switchMap(() => authService.checkRegisterAvailability(request)),
      map((result) => {
        last = { key, registered: !!result?.[resultField] };
        return toErrors(control, last.registered);
      }),
      // A failed check must not block the form: registration validates again on submit.
      catchError(() => of(null))
    );
  };
}
