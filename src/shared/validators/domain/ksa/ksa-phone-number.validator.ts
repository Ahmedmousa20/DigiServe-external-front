import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

//#region Constants

/**
 * KSA Phone Number Patterns
 * - Saudi mobile numbers: start with 05 or +9665 or 009665 or 9665
 * - Followed by specific prefixes: 5, 0, 3, 6, 4, 9, 1, 8, 7
 * - Then 7 more digits
 */
const KSA_PHONE_PATTERNS = {
  MOBILE: /^(009665|9665|\+9665|05|5)(5|0|3|6|4|9|1|8|7)([0-9]{7})$/,
  LANDLINE: /^(009661|9661|\+9661|01|1)([1-9])([0-9]{7})$/,
} as const;

//#endregion

//#region Validators

/**
 * Validates Saudi mobile phone number format.
 *
 * Rules:
 * - Optional by default (doesn't fail on empty/null). Use Validators.required separately if needed.
 * - If provided, must match Saudi mobile number format
 * - Supports formats: 05xxxxxxxx, +9665xxxxxxxx, 009665xxxxxxxx, 9665xxxxxxxx, 5xxxxxxxx
 *
 * Error:
 * - { ksaPhoneNumber: true }
 *
 * Usage:
 * phoneNumber: new FormControl('', [ksaPhoneNumberValidator()])
 * phoneNumber: new FormControl('', [Validators.required, ksaPhoneNumberValidator()])
 */
export function ksaPhoneNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // Treat empty as valid here; combine with Validators.required if the field is required.
    if (value === null || value === undefined || (typeof value === 'string' && value.trim().length === 0)) {
      return null;
    }

    const normalized = String(value).trim();

    return KSA_PHONE_PATTERNS.MOBILE.test(normalized)
      ? null
      : { ksaPhoneNumber: true };
  };
}

/**
 * Validates Saudi landline phone number format.
 *
 * Rules:
 * - Optional by default (doesn't fail on empty/null). Use Validators.required separately if needed.
 * - If provided, must match Saudi landline number format
 * - Supports formats: 01xxxxxxxx, +9661xxxxxxxx, 009661xxxxxxxx, 9661xxxxxxxx, 1xxxxxxxx
 *
 * Error:
 * - { ksaLandlineNumber: true }
 */
export function ksaLandlineNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (value === null || value === undefined || (typeof value === 'string' && value.trim().length === 0)) {
      return null;
    }

    const normalized = String(value).trim();

    return KSA_PHONE_PATTERNS.LANDLINE.test(normalized)
      ? null
      : { ksaLandlineNumber: true };
  };
}

/**
 * Validates any Saudi phone number (mobile or landline).
 *
 * Rules:
 * - Optional by default (doesn't fail on empty/null). Use Validators.required separately if needed.
 * - If provided, must match either mobile or landline format
 *
 * Error:
 * - { ksaPhoneNumber: true }
 */
export function ksaAnyPhoneNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (value === null || value === undefined || (typeof value === 'string' && value.trim().length === 0)) {
      return null;
    }

    const normalized = String(value).trim();

    const isMobile = KSA_PHONE_PATTERNS.MOBILE.test(normalized);
    const isLandline = KSA_PHONE_PATTERNS.LANDLINE.test(normalized);

    return (isMobile || isLandline)
      ? null
      : { ksaPhoneNumber: true };
  };
}

//#endregion

//#region Export Constants

export const KSA_PHONE_VALIDATORS = {
  mobile: ksaPhoneNumberValidator,
  landline: ksaLandlineNumberValidator,
  any: ksaAnyPhoneNumberValidator,
} as const;

//#endregion