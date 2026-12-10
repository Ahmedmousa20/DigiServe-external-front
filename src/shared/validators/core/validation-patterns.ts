/**
 * Validation patterns and constants used across the application
 * Centralized location for all regex patterns and validation rules
 */

//#region Constants

export const VALIDATION_LENGTHS = {
  // General
  MIN_LENGTH: 3,
  MAX_LENGTH: 100,
  
  // Names and Text
  NAME_MAX: 100,
  ARABIC_NAME_MAX: 250,
  ENGLISH_NAME_MAX: 250,
  SHORT_NAME_MAX: 30,
  
  // Contact Information
  EMAIL_MAX: 200,
  PHONE_NUMBER_MAX: 15,
  ADDRESS_MAX: 1000,
  
  // Passwords
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 20,
  
  // Numbers and IDs
  UNION_NUMBER: 10,
  QID_MIN: 11,
  QID_MAX: 11,
  SWIFT_CODE_MIN: 8,
  SWIFT_CODE_MAX: 11,
  
  // Content
  NOTES: 2000,
  EXPLANATIONS: 1333,
  DESCRIPTION: 4000,
  
  // Numeric limits
  MAX_DIGITS: 999_999_999,
  INT_MAX: 2_147_483_647,
  DECIMAL_PLACES: 2,
  NUMBERS_MAXLENGTH: 4,
} as const;

//#endregion

//#region Regex Patterns

export const VALIDATION_PATTERNS = {
  // Language-specific patterns
  ENGLISH_ONLY: /^[a-zA-Z ]+$/,
  ARABIC_ONLY: /^[\u0621-\u064A ]+$/,
  ENGLISH_NUMBERS: /^[a-zA-Z0-9 ]+$/,
  ARABIC_NUMBERS: /^[\u0621-\u064A0-9\u0660-\u0669 ]+$/,
  ENGLISH_ARABIC: /^[a-zA-Z\u0621-\u064A ]+$/,
  ENGLISH_ARABIC_NUMBERS: /^[a-zA-Z\u0621-\u064A0-9\u0660-\u0669 ]+$/,
  
  // Numbers only
  NUMBERS_ONLY: /^\d+$/,
  POSITIVE_NUMBERS: /^[1-9]\d*$/,
  DECIMAL_NUMBERS: /^\d+(\.\d{1,2})?$/,
  
  // Contact patterns
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  PHONE_SAUDI: /^(009665|9665|\+9665|05|5)(5|0|3|6|4|9|1|8|7)([0-9]{7})$/,
  PHONE_INTERNATIONAL: /^[+]?[0-9]+$/,
  
  // KSA-specific patterns
  KSA_UNIFIED_NUMBER: /^7\d{9}$/,
  
  // Security patterns
  PASSWORD_STRONG: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  
  // Web patterns
  URL: /^((https?|ftp|smtp):\/\/)?(www.)?[a-z0-9-]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_=]+=[a-zA-Z0-9-%]+&?)?$/,
  WEBSITE: /^((https?|ftp|smtp):\/\/)?(www.)?[a-z0-9-]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_=]+=[a-zA-Z0-9-%]+&?)?$/,
  
  // Document patterns
  PASSPORT: /^[A-Z][0-9]{8,}$/,
} as const;

//#endregion

//#region Pattern Types

export type ValidationPatternKey = keyof typeof VALIDATION_PATTERNS;

//#endregion

//#region Error Messages

export const VALIDATION_ERROR_KEYS = {
  // Required
  REQUIRED: 'required',
  
  // Format errors
  INVALID_FORMAT: 'invalidFormat',
  INVALID_EMAIL: 'email',
  INVALID_PHONE: 'invalidPhone',
  INVALID_URL: 'invalidUrl',
  
  // Length errors
  MIN_LENGTH: 'minlength',
  MAX_LENGTH: 'maxlength',
  
  // Number errors
  MIN: 'min',
  MAX: 'max',
  NOT_ZERO: 'notZero',
  NOT_POSITIVE: 'notPositive',
  
  // KSA-specific errors
  KSA_UNIFIED_NUMBER: 'ksaUnifiedNumber',
  
  // Cross-field errors
  MISMATCH: 'mismatch',
  DATE_RANGE: 'dateRange',
  TIME_RANGE: 'timeRange',
  
  // Business logic errors
  EVENT_OWNER_VALIDATION: 'eventOwnerValidation',
  EVENT_VENUE_VALIDATION: 'eventVenueValidation',
} as const;

//#endregion