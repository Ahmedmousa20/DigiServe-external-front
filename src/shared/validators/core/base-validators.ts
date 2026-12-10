import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { VALIDATION_PATTERNS, VALIDATION_LENGTHS, VALIDATION_ERROR_KEYS } from './validation-patterns';

/**
 * Base validators that can be reused across the application
 * These are atomic validators that handle single validation rules
 */

//#region Utility Functions

function isBlank(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim().length === 0)
  );
}

//#endregion

//#region Pattern Validators

/**
 * Creates a pattern validator for the given pattern key
 */
export function patternValidator(patternKey: keyof typeof VALIDATION_PATTERNS): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null; // Let required validator handle empty values
    }

    const pattern = VALIDATION_PATTERNS[patternKey];
    const value = String(control.value).trim();
    
    return pattern.test(value) ? null : { [VALIDATION_ERROR_KEYS.INVALID_FORMAT]: { pattern: patternKey } };
  };
}

/**
 * Validates Arabic text only
 */
export function arabicOnlyValidator(): ValidatorFn {
  return patternValidator('ARABIC_ONLY');
}

/**
 * Validates English text only
 */
export function englishOnlyValidator(): ValidatorFn {
  return patternValidator('ENGLISH_ONLY');
}

/**
 * Validates numbers only
 */
export function numbersOnlyValidator(): ValidatorFn {
  return patternValidator('NUMBERS_ONLY');
}

/**
 * Validates positive numbers (greater than 0)
 */
export function positiveNumberValidator(): ValidatorFn {
  return patternValidator('POSITIVE_NUMBERS');
}

//#endregion

//#region Length Validators

/**
 * Creates a max length validator with standard error format
 */
export function maxLengthValidator(maxLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }

    const value = String(control.value);
    return value.length > maxLength 
      ? { [VALIDATION_ERROR_KEYS.MAX_LENGTH]: { requiredLength: maxLength, actualLength: value.length } }
      : null;
  };
}

/**
 * Creates a min length validator with standard error format
 */
export function minLengthValidator(minLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }

    const value = String(control.value);
    return value.length < minLength 
      ? { [VALIDATION_ERROR_KEYS.MIN_LENGTH]: { requiredLength: minLength, actualLength: value.length } }
      : null;
  };
}

//#endregion

//#region Number Validators

/**
 * Validates that a value is not zero
 */
export function notZeroValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }
    
    const value = Number(control.value);
    return value === 0 ? { [VALIDATION_ERROR_KEYS.NOT_ZERO]: { value: control.value } } : null;
  };
}

/**
 * Validates that a numeric value is positive (greater than 0)
 */
export function positiveValueValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }
    
    const value = Number(control.value);
    if (isNaN(value)) {
      return { [VALIDATION_ERROR_KEYS.INVALID_FORMAT]: { value: control.value } };
    }
    
    return value <= 0 ? { [VALIDATION_ERROR_KEYS.NOT_POSITIVE]: { value: control.value } } : null;
  };
}

/**
 * Creates a min value validator
 */
export function minValueValidator(minValue: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }
    
    const value = Number(control.value);
    if (isNaN(value)) {
      return { [VALIDATION_ERROR_KEYS.INVALID_FORMAT]: { value: control.value } };
    }
    
    return value < minValue ? { [VALIDATION_ERROR_KEYS.MIN]: { min: minValue, actual: value } } : null;
  };
}

/**
 * Creates a max value validator
 */
export function maxValueValidator(maxValue: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }
    
    const value = Number(control.value);
    if (isNaN(value)) {
      return { [VALIDATION_ERROR_KEYS.INVALID_FORMAT]: { value: control.value } };
    }
    
    return value > maxValue ? { [VALIDATION_ERROR_KEYS.MAX]: { max: maxValue, actual: value } } : null;
  };
}

//#endregion

//#region Array Validators

/**
 * Validates that an array is not empty
 */
export function notEmptyArrayValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // Let required validator handle null/undefined
    }
    
    if (!Array.isArray(control.value)) {
      return { [VALIDATION_ERROR_KEYS.INVALID_FORMAT]: { value: control.value } };
    }
    
    return control.value.length === 0 ? { [VALIDATION_ERROR_KEYS.REQUIRED]: { value: control.value } } : null;
  };
}

//#endregion

//#region Contact Validators

/**
 * Validates email format using the standard pattern
 */
export function emailFormatValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }

    const value = String(control.value).trim();
    return VALIDATION_PATTERNS.EMAIL.test(value) 
      ? null 
      : { [VALIDATION_ERROR_KEYS.INVALID_EMAIL]: { value } };
  };
}

/**
 * Validates Saudi phone number format
 */
export function saudiPhoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }

    const value = String(control.value).trim();
    return VALIDATION_PATTERNS.PHONE_SAUDI.test(value) 
      ? null 
      : { [VALIDATION_ERROR_KEYS.INVALID_PHONE]: { value } };
  };
}

/**
 * Validates international phone number format
 */
export function internationalPhoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }

    const value = String(control.value).trim();
    return VALIDATION_PATTERNS.PHONE_INTERNATIONAL.test(value) 
      ? null 
      : { [VALIDATION_ERROR_KEYS.INVALID_PHONE]: { value } };
  };
}

//#endregion

//#region URL Validators

/**
 * Validates URL format
 */
export function urlFormatValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (isBlank(control.value)) {
      return null;
    }

    const value = String(control.value).trim();
    return VALIDATION_PATTERNS.URL.test(value) 
      ? null 
      : { [VALIDATION_ERROR_KEYS.INVALID_URL]: { value } };
  };
}

//#endregion

//#region Export Constants

export const BASE_VALIDATORS = {
  // Pattern validators
  arabicOnly: arabicOnlyValidator,
  englishOnly: englishOnlyValidator,
  numbersOnly: numbersOnlyValidator,
  positiveNumber: positiveNumberValidator,
  
  // Length validators
  maxLength: maxLengthValidator,
  minLength: minLengthValidator,
  
  // Number validators
  notZero: notZeroValidator,
  positiveValue: positiveValueValidator,
  minValue: minValueValidator,
  maxValue: maxValueValidator,
  
  // Array validators
  notEmptyArray: notEmptyArrayValidator,
  
  // Contact validators
  emailFormat: emailFormatValidator,
  saudiPhone: saudiPhoneValidator,
  internationalPhone: internationalPhoneValidator,
  
  // URL validators
  urlFormat: urlFormatValidator,
  
  // Pattern validator factory
  pattern: patternValidator,
} as const;

//#endregion