import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ksaUnifiedNumberValidator } from '../ksa/ksa-unified-number.validator';
import { VALIDATION_ERROR_KEYS } from '../../core/validation-patterns';
import {
  FormControlName,
  isBlank,
  getChild,
  addOrRemoveErrorKey,
  clearOwnedErrors
} from './form-validator-utils';

//#region Types & Constants

type EventOwnerControlName =
  | 'isGovernmentAgency'
  | 'insideTheKingdom'
  | 'fkEventManagerId'
  | 'unifiedNumber'
  | 'attachmentUrl'
  | 'ownerName'
  | 'commercialActivityName'
  | 'officialAssigneeName'
  | 'email'
  | 'phoneNumber';

/**
 * Error keys owned by THIS validator.
 * Best practice: only add/remove keys you own; never wipe other validators' errors.
 */
const OWNED_ERROR_KEYS = [
  VALIDATION_ERROR_KEYS.REQUIRED,
  VALIDATION_ERROR_KEYS.INVALID_EMAIL,
  VALIDATION_ERROR_KEYS.KSA_UNIFIED_NUMBER
] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//#endregion

//#region Validation Functions

function requireNonBlank(group: AbstractControl, fieldName: EventOwnerControlName): boolean {
  const control = getChild(group, fieldName);
  const invalid = isBlank(control?.value);

  addOrRemoveErrorKey(control, VALIDATION_ERROR_KEYS.REQUIRED, invalid);
  return invalid;
}

function validateEmailFormat(group: AbstractControl, fieldName: EventOwnerControlName): boolean {
  const control = getChild(group, fieldName);
  const value = control?.value;

  const invalid =
    !isBlank(value) &&
    typeof value === 'string' &&
    !EMAIL_REGEX.test(value.trim());

  addOrRemoveErrorKey(control, VALIDATION_ERROR_KEYS.INVALID_EMAIL, invalid);
  return invalid;
}

function validateUnifiedNumber(group: AbstractControl, fieldName: EventOwnerControlName): boolean {
  const control = getChild(group, fieldName);

  if (!control) return false;

  // If field is blank, don't add format validation error (required error will handle empty case)
  if (isBlank(control.value)) {
    addOrRemoveErrorKey(control, VALIDATION_ERROR_KEYS.KSA_UNIFIED_NUMBER, false);
    return false;
  }

  // Use the KSA unified number validator
  const validator = ksaUnifiedNumberValidator();
  const result = validator(control);
  const invalid = result !== null;

  addOrRemoveErrorKey(control, VALIDATION_ERROR_KEYS.KSA_UNIFIED_NUMBER, invalid);
  return invalid;
}

//#endregion

//#region Validator

/**
 * Cross-field validator rules:
 * - Always require `fkEventManagerId`
 * - If isGovernmentAgency = false: only require `fkEventManagerId`
 * - If isGovernmentAgency = true:
 *   - If insideTheKingdom = true: require `unifiedNumber`, `attachmentUrl`
 *   - Else: require ownerName, commercialActivityName, officialAssigneeName, email, phoneNumber
 *     + validate email format if provided
 */
export function eventOwnerMatchValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    if (!group) return null;

    const isGovernmentAgency = getChild(group, 'isGovernmentAgency' as FormControlName)?.value;
    const insideTheKingdom = getChild(group, 'insideTheKingdom')?.value;

    const allFields: EventOwnerControlName[] = [
      'fkEventManagerId',
      'unifiedNumber',
      'attachmentUrl',
      'ownerName',
      'commercialActivityName',
      'officialAssigneeName',
      'email',
      'phoneNumber',
    ];

    // Clear only our owned errors to avoid stale errors while preserving other validators.
    clearOwnedErrors(group, allFields, OWNED_ERROR_KEYS);

    let hasErrors = false;

    // Always required
    hasErrors = requireNonBlank(group, 'fkEventManagerId') || hasErrors;

    // If isGovernmentAgency is not true, skip conditional validation
    // (the fields are hidden/disabled in this case)
    if (isGovernmentAgency !== true) {
      return hasErrors ? { [VALIDATION_ERROR_KEYS.EVENT_OWNER_VALIDATION]: true } : null;
    }

    // If insideTheKingdom is null (not selected yet), skip conditional validation
    // (the fields are hidden/disabled in this case)
    if (insideTheKingdom === null || insideTheKingdom === undefined) {
      return hasErrors ? { [VALIDATION_ERROR_KEYS.EVENT_OWNER_VALIDATION]: true } : null;
    }

    // isGovernmentAgency = true AND insideTheKingdom is selected
    // Now attachmentUrl is always required when isGovernmentAgency = true AND insideTheKingdom is selected
    hasErrors = requireNonBlank(group, 'attachmentUrl') || hasErrors;

    if (insideTheKingdom === true) {
      // Inside Kingdom: unifiedNumber is optional, but if provided, validate format
      hasErrors = validateUnifiedNumber(group, 'unifiedNumber') || hasErrors;
    } else {
      // Outside Kingdom: require all outside fields
      const requiredOutside: EventOwnerControlName[] = [
        'ownerName',
        'commercialActivityName',
        'officialAssigneeName',
        'email',
        'phoneNumber',
      ];

      for (const field of requiredOutside) {
        hasErrors = requireNonBlank(group, field) || hasErrors;
      }

      // Email format (only if non-blank; required handled above)
      hasErrors = validateEmailFormat(group, 'email') || hasErrors;
    }

    // Group-level error; field errors are used by UI.
    return hasErrors ? { [VALIDATION_ERROR_KEYS.EVENT_OWNER_VALIDATION]: true } : null;
  };
}

//#endregion