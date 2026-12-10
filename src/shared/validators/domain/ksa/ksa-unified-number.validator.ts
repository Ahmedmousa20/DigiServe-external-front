import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { VALIDATION_PATTERNS, VALIDATION_ERROR_KEYS } from '../../core/validation-patterns';

//#region Constants

/**
 * KSA Unified Number (رقم 700 الموحد)
 * - Exactly 10 digits
 * - Must start with "700"
 */
const KSA_UNIFIED_NUMBER_REGEX = VALIDATION_PATTERNS.KSA_UNIFIED_NUMBER;

//#endregion

//#region Validator

/**
 * Validates Saudi "Unified Number" (رقم 700 الموحد).
 *
 * Rules:
 * - Optional by default (doesn't fail on empty/null). Use Validators.required separately if needed.
 * - If provided, must be:
 *   - 10 digits total
 *   - starts with "700"
 *
 * Error:
 * - { ksaUnifiedNumber: true }
 *
 * Usage:
 * unifiedNumber: new FormControl('', [ksaUnifiedNumberValidator()])
 * unifiedNumber: new FormControl('', [Validators.required, ksaUnifiedNumberValidator()])
 */

export function ksaUnifiedNumberValidator(): ValidatorFn {
  const KSA_UNIFIED_NUMBER_REGEX = /^(7[0-9]{2})\d{7}$/;
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // Optional by default
    if (
      value === null ||
      value === undefined ||
      (typeof value === 'string' && value.trim().length === 0)
    ) {
      return null;
    }

    const normalized = String(value).trim();

    return KSA_UNIFIED_NUMBER_REGEX.test(normalized)
      ? null
      : { ksaUnifiedNumber: true };
  };
}


//#endregion
