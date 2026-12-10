import { isValidValue } from '@core/utils/utils';
import { AbstractControl, FormControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

const defaultLengths = {
  MIN_LENGTH: 3,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 20,
  SHORT_NAME_MAX: 30,
  MIN_LENGTH_MESSAGE: 20,
  ARABIC_NAME_MAX: 250,
  MAX_length: 200,
  REGION_NAME_MAX: 100,
  NAME_MAX: 100,
  ENGLISH_NAME_MAX: 250,
  NOTES: 2000,
  EMAIL_MAX: 200,
  PHONE_NUMBER_MAX: 15,
  ADDRESS_MAX: 1000,
  QID_MIN: 11,
  QID_MAX: 11,
  SWIFT_CODE_MIN: 8,
  SWIFT_CODE_MAX: 11,
  NUMBERS_MAXLENGTH: 4,
  DECIMAL_PLACES: 2,
  EXPLANATIONS: 1333,
  _500: 500,
  INT_MAX: 2_147_483_647,
  MIN_NUM_1_9: 1,
  DESC: 4000,
  EXTERNAL_MESSAGE: 1000,
  UNION_NUMBER: 10,
  MAX_DIGITS: 999_999_999,
};

export function pattern(patternName: customValidationTypes): ValidatorFn {
  if (!patternName || !validationPatterns.hasOwnProperty(patternName)) {
    return Validators.nullValidator;
  }

  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const response: object = {};
    // @ts-ignore
    response[patternName] = true;
    return !validationPatterns[patternName].test(control.value) ? response : null;
  };
}

export type customValidationTypes =
  | 'ENG_NUM'
  | 'AR_NUM'
  | 'ENG_ONLY'
  | 'AR_ONLY'
  | 'ENG_NUM_ONLY'
  | 'AR_NUM_ONLY'
  | 'ENG_NUM_ONE_ENG'
  | 'AR_NUM_ONE_AR'
  | 'ENG_AR_ONLY'
  | 'ENG_AR_NUM_ONLY'
  | 'ENG_NO_SPACES_ONLY'
  | 'PASSPORT'
  | 'EMAIL'
  | 'NUM_HYPHEN_COMMA'
  | 'PHONE_NUMBER'
  | 'WEBSITE'
  | 'URL'
  | 'HAS_LETTERS'
  | 'PASSWORD'
  | 'SAUDI_NUMBER'
  | 'MIN_NUM_1_9'
  | 'INVALID_URL'
  | 'ENG_NUMMBER_ONLY'
  | 'NUMBER_WITH_COUNTRY_CODE'
  | 'UNIFIED_NUMBER'
  | 'WHITE_SPACES';

export const validationPatterns: any = {
  ENG_NUM: new RegExp(/^[^\u0600-\u06FF]+$/),
  AR_NUM: new RegExp(/^[^A-Za-z]+$/),
  ENG_ONLY: new RegExp(/^[a-zA-Z ]+$/),
  AR_ONLY: new RegExp(/^[\u0621-\u064A ]+$/),
  ENG_NUM_ONLY: new RegExp(/^[a-zA-Z0-9]+$/),
  AR_NUM_ONLY: new RegExp(/^[\u0621-\u064A0-9\u0660-\u0669]+$/),
  ENG_NUM_ONE_ENG: new RegExp(/^(?=.*[a-zA-Z])([a-zA-Z0-9\- ]+)$/),
  AR_NUM_ONE_AR: new RegExp(/^(?=.*[\u0621-\u064A])([\u0621-\u064A0-9\u0660-\u0669\- ]+)$/),
  ENG_AR_ONLY: new RegExp(/^[a-zA-Z\u0621-\u064A ]+$/),
  ENG_AR_NUM_ONLY: new RegExp(/^[a-zA-Z\u0621-\u064A0-9\u0660-\u0669 ]+$/),
  ENG_NO_SPACES_ONLY: new RegExp(/^[a-zA-Z]+$/),
  PASSPORT: new RegExp('^[A-Z][0-9]{8,}$'),
  INVALID_URL: new RegExp(/^(?=.{1,2083}$)(https?|ftp):\/\/[A-Za-z0-9._~\/?#%=&:-]+$/),
  ENG_NUMMBER_ONLY: new RegExp(/^\d+$/),
  // EMAIL: new RegExp(
  //   /(?:[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?|[a-z0-9-]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)])/
  // ),
  EMAIL: new RegExp(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
  NUM_HYPHEN_COMMA: new RegExp('^(?=.*?[1-9])[0-9-,._]+$'),
  // PHONE_NUMBER: new RegExp('^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$','gmi')
  PHONE_NUMBER: new RegExp(/^[+]?[0-9]+$/),
  WEBSITE: new RegExp(
    /^((https?|ftp|smtp):\/\/)?(www.)?[a-z0-9-]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_=]+=[a-zA-Z0-9-%]+&?)?$/
  ),
  URL: new RegExp(
    'https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,}'
  ),
  HAS_LETTERS: new RegExp(
    /^[\u0621-\u064A0-9\u0660-\u0669\u0621-\u064Aa-zA-Z0-9]*[\u0621-\u064Aa-zA-Z ]/
  ),
  // PASSWORD: new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{7,}$'),
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]{8,}$/,
  SAUDI_NUMBER: new RegExp('^(009665|9665|\\+9665|05|5)(5|0|3|6|4|9|1|8|7)([0-9]{7})$'),
  MIN_NUM_1_9: new RegExp('^[1-9]\\d*$'),
  NUMBER_WITH_COUNTRY_CODE: new RegExp('^[^A-Za-z\u0600-\u06FF]+$'),
  UNIFIED_NUMBER: new RegExp('^7\\d{9}$'),
  WHITE_SPACES: /\S/


};

export function timeFromBeforeTimeTo(fromKey: string, toKey: string): ValidatorFn {
  return (form: AbstractControl): ValidationErrors | null => {
    const fromControl = form.get(fromKey);
    const toControl = form.get(toKey);

    if (!fromControl?.value || !toControl?.value) return null;

    const from = new Date(fromControl.value);
    const to = new Date(toControl.value);

    from.setSeconds(0, 0);
    to.setSeconds(0, 0);

    return from >= to ? { timeFromAfterTimeTo: true } : null;
  };
}

/**
 * "To" time control whose time of day must be later than a sibling "from" time control.
 * Only hours and minutes are compared (time-only pickers carry arbitrary dates).
 * Error: { timeToNotAfterFrom: true }. Re-run it when the sibling changes.
 */
export function timeAfterSibling(fromControlName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const fromValue = control.parent?.get(fromControlName)?.value;
    if (!fromValue || !control.value) return null;

    const from = new Date(fromValue);
    const to = new Date(control.value);
    if (isNaN(from.getTime()) || isNaN(to.getTime())) return null;

    const fromMinutes = from.getHours() * 60 + from.getMinutes();
    const toMinutes = to.getHours() * 60 + to.getMinutes();
    return toMinutes > fromMinutes ? null : { timeToNotAfterFrom: true };
  };
}

export function dateGreaterThan(fromKey: string, toKey: string): ValidatorFn {
  return (form: AbstractControl): ValidationErrors | null => {
    const fromControl = form.get(fromKey);
    const toControl = form.get(toKey);

    if (!fromControl?.value || !toControl?.value) return null;

    const from = new Date(fromControl.value);
    const to = new Date(toControl.value);

    return to <= from ? { dateNotGreaterThan: true } : null;
  };
}
export function startsWithTenValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === undefined) {
      return null;
    }

    const value = control.value.toString();

    return value.startsWith('10')
      ? null
      : { startsWithTen: true };
  };
}
export function isBlankValue(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim().length === 0)
  );
}

export function requiredNoWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    isBlankValue(control.value) ? { required: true } : null;
}

// Entry fields that feed a table: required only while the table has fewer rows than countKey asks for.
export function requiredWhileListIncompleteValidator(listKey: string, countKey: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const parent = control.parent;
    if (!parent) return null;
    const requiredCount = Number(parent.get(countKey)?.value) || 0;
    const list = parent.get(listKey)?.value;
    const length = Array.isArray(list) ? list.length : 0;
    if (length >= requiredCount) return null;
    return isBlankValue(control.value) ? { required: true } : null;
  };
}

export function agreementRequiredValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    control.value === true ? null : { agreementRequired: true };
}

export function participationProductsValidator(
  minCount: number,
  maxCount: number,
  rateKey: string = 'participationRate'
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const products = Array.isArray(control.value) ? control.value : [];
    if (products.length < minCount) return { minProductsRequired: true };
    const total = products.reduce((sum: number, p: any) => sum + (Number(p?.[rateKey]) || 0), 0);
    if (products.length > maxCount || total !== 100) return { productsMaxAndTotal: true };
    return null;
  };
}

export function minArrayLengthValidator(errorKey: string, minLength: number = 1): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    const length = Array.isArray(value) ? value.length : 0;
    return length < minLength ? { [errorKey]: true } : null;
  };
}

export function requiredWhen(conditionKey: string, conditionValue: any): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.parent) return null;

    const conditionControl = control.parent.get(conditionKey);
    if (!conditionControl) return null;

    const shouldBeRequired = conditionControl.value === conditionValue;

    if (shouldBeRequired && !control.value) {
      return { required: true };
    }

    return null;
  };
}

export const CustomValidators = {
  defaultLengths,
  pattern,
  strongPassword,
  match,
  dateGreaterThan,
  requiredWhen,
  maxDigitsValidator,
  noWhitespace
};

export const completeRangeValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const v = control.value as Date[] | null;
  if (!v || v.length === 0) return null;
  const [from, to] = v;
  return from && to ? null : { rangeIncomplete: true };
};
export function match(matchTo: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.parent) return null;

    const matchControl = control.parent.get(matchTo);
    if (!matchControl) return null;

    return matchControl.value === control.value ? null : { mismatch: true };
  };
}
export function strongPassword(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) return null;

    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasDigit = /\d/.test(value);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(value);
    const isLongEnough = value.length >= defaultLengths.PASSWORD_MIN;
    const isShortEnough = value.length <= defaultLengths.PASSWORD_MAX;

    const valid =
      hasUpperCase && hasLowerCase && hasDigit && hasSpecial && isLongEnough && isShortEnough;

    return valid
      ? null
      : {
        strongPassword: {
          hasUpperCase,
          hasLowerCase,
          hasDigit,
          hasSpecial,
          isLongEnough,
          isShortEnough,
        },
      };
  };
}

export function maxDigitsValidator(maxDigits: number = 4): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (value == null || value === '') return null;

    const digitsOnly = value.toString().replace(/\D/g, '');
    return digitsOnly.length > maxDigits
      ? { maxDigits: { required: maxDigits, actual: digitsOnly.length } }
      : null;
  };
}
function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

/** issueDateGregorian must be at least N days from today (inclusive). */
export function minDaysFromTodayValidator(daysFromNow: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const v = control.value as Date | null;
    if (!v) return null;

    const selected = startOfDay(v);
    const today = startOfDay(new Date());
    const minAllowed = addDays(today, daysFromNow);

    return selected < minAllowed ? { minDaysFromToday: { daysFromNow, minAllowed } } : null;
  };
}

/**
 * dueDateGregorian must be within [issueDateGregorian, issueDateGregorian + windowDays]
 * (inclusive).
 */
export function dateWithinDaysFromAnotherValidator(
  startControlName: string,
  endControlName: string,
  windowDays: number
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = group.get(startControlName)?.value as Date | null;
    const end = group.get(endControlName)?.value as Date | null;
    if (!start || !end) return null;

    const s = startOfDay(start);
    const e = startOfDay(end);
    const max = addDays(s, windowDays);

    if (e < s) return { dateRange: { reason: 'endBeforeStart' } };
    if (e > max) return { dateRange: { reason: 'endAfterMax', max } };

    return null;
  };
}


/**
 * End-date control that must not fall before a sibling start-date control (day precision).
 * Error: { startAfterEnd: true } → "Start date must be before end date".
 * Re-run it when the start changes (see attachEndDateOrderCheck).
 */
const endDateOrderValidators = new Map<string, ValidatorFn>();
export function endDateNotBeforeSibling(startControlName: string): ValidatorFn {
  let validator = endDateOrderValidators.get(startControlName);
  if (!validator) {
    validator = (control: AbstractControl): ValidationErrors | null => {
      const startValue = control.parent?.get(startControlName)?.value;
      if (!startValue || !control.value) return null;
      const start = new Date(startValue);
      const end = new Date(control.value);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
      return startOfDay(end) < startOfDay(start) ? { startAfterEnd: true } : null;
    };
    endDateOrderValidators.set(startControlName, validator);
  }
  return validator;
}

const endDateOrderWatched = new WeakSet<AbstractControl>();
/**
 * Keep an end date that is earlier than its start date (instead of erasing it) and flag it with
 * the date-order message. Safe to call repeatedly: the validator is added once per control and
 * the start date is watched once.
 */
export function attachEndDateOrderCheck(
  form: AbstractControl,
  startControlName: string,
  endControlName: string
): void {
  const start = form.get(startControlName);
  const end = form.get(endControlName);
  if (!start || !end) return;

  const validator = endDateNotBeforeSibling(startControlName);
  if (!end.hasValidator(validator)) {
    end.addValidators(validator);
    end.updateValueAndValidity({ emitEvent: false });
  }

  if (endDateOrderWatched.has(start)) return;
  endDateOrderWatched.add(start);
  start.valueChanges.subscribe(() => {
    // the validator may have been cleared by a validator reset since it was attached
    if (!end.hasValidator(validator)) end.addValidators(validator);
    end.updateValueAndValidity();
    // show the message right away when the new start passes an end date the user already picked
    if (end.value && end.hasError('startAfterEnd')) end.markAsTouched();
  });
}

export function maxSiblingValue(siblingControlName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const parent = control.parent;
    if (!parent) return null;

    const sibling = parent.get(siblingControlName);
    const max = Number(sibling?.value);
    const current = Number(control.value);

    // if one of them is empty/non-number -> ignore here (let required/other validators handle)
    if (!Number.isFinite(max) || !Number.isFinite(current)) return null;

    return current > max ? { maxSiblingValue: { max, actual: current } } : null;
  };
}

/**
 * Array control whose length must equal the numeric value of a sibling control.
 * Error: { lengthMatchesSibling: { expected, actual } }. Ignored while the sibling is empty
 * (its own `required` handles that). Re-run it when the sibling changes.
 */
export function lengthMatchesSibling(siblingControlName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const sibling = control.parent?.get(siblingControlName);
    if (!sibling) return null;

    const rawExpected = sibling.value;
    if (rawExpected === null || rawExpected === undefined || rawExpected === '') return null;
    const expected = Number(rawExpected);
    if (!Number.isFinite(expected)) return null;

    const actual = Array.isArray(control.value) ? control.value.length : 0;
    return actual === expected ? null : { lengthMatchesSibling: { expected, actual } };
  };
}

export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {

    const value = control.value;
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const isAllSpaces = typeof value === 'string' && value.trim().length === 0;

    return isAllSpaces ? { allSpaces: true } : null;
  };

}
// this is is valid and used in the code
export function noWhitespace(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (value == null) return null;

    if (typeof value !== 'string') return null;

    return value.trim().length === 0
      ? { whitespace: true }
      : null;
  }
}
