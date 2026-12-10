import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Subscription } from 'rxjs';

import moment from 'moment-hijri';
import {
  DOCUMENT_TYPE_IDS,
  GCC_NATIONALITY_IDS,
  SAUDI_NATIONALITY_ID,
} from '@core/enums/DOCUMENT_TYPE_IDS';
import { RequiredWithTrim } from '@core/app-configs/required-with-tirm';

export const genericDateOnlyConvertor = function (model: any) {
  if (!model) return model;

  Object.keys(model).forEach((key) => {
    const value = model[key];

    // Only transform if it's specifically a Date
    if (value instanceof Date) {
      const year = model[key].getFullYear();
      const month = `${model[key].getMonth() + 1}`.padStart(2, '0');
      const day = `${model[key].getDate()}`.padStart(2, '0');
      model[key] = `${year}-${month}-${day}`;
    }
  });

  return model;
};

export function extractTime12HourArabic(date: Date | string | null): string {
  if (!date) return '';

  const d = new Date(date);
  let formatted = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return formatted.replace('AM', 'ص').replace('PM', 'م');
}
const pad2 = (n: number) => n.toString().padStart(2, '0');

export function toTimeOnlyString(value: unknown): string | null {
  if (value == null) return null;

  // PrimeNG timeOnly غالباً بيرجع Date
  if (value instanceof Date && !isNaN(value.getTime())) {
    const hh = pad2(value.getHours());
    const mm = pad2(value.getMinutes());
    const ss = pad2(value.getSeconds());
    return `${hh}:${mm}:${ss}`;
  }

  // لو أصلاً string "HH:mm" أو "HH:mm:ss"
  if (typeof value === 'string') {
    const s = value.trim();
    if (!s) return null;

    // 12-hour format: "01:30 PM", "01:30 AM", "01:30 ص", "01:30 م"
    const match12h = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM|ص|م)/i);
    if (match12h) {
      let h = parseInt(match12h[1], 10);
      const m = parseInt(match12h[2], 10);
      const period = match12h[3];
      const isPM = period === 'م' || period.toUpperCase() === 'PM';

      if (isPM && h !== 12) h += 12;
      if (!isPM && h === 12) h = 0;

      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return `${pad2(h)}:${pad2(m)}:00`;
      return null;
    }

    // "HH:mm" -> "HH:mm:00"
    if (/^\d{1,2}:\d{2}$/.test(s)) {
      const [h, m] = s.split(':').map(Number);
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return `${pad2(h)}:${pad2(m)}:00`;
      return null;
    }

    // "HH:mm:ss"
    if (/^\d{1,2}:\d{2}:\d{2}$/.test(s)) {
      const [h, m, sec] = s.split(':').map(Number);
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59 && sec >= 0 && sec <= 59)
        return `${pad2(h)}:${pad2(m)}:${pad2(sec)}`;
      return null;
    }

    return null;
  }

  return null;
}

export const toDateOnly = function (date: any) {
  date = new Date(date);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const toDateTime = function (date: any) {
  date = date?.toString() ?? '';
  date = new Date(date);
  return date;
};

export function timeStringToDate(value: string): Date {
  const [hours, minutes, seconds] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, seconds || 0, 0);
  return date;
}

export function dateToTimeString(date: Date): string | null {
  if (!date) return null;
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}:00`;
}

// create a function that takes a UTC date and returns the date in local time
export const toLocalTime = function (date: any) {
  date = new Date(date);
  return date.toLocaleString();
};

export function markFormGroupTouched(form: FormGroup | FormArray) {
  Object.values(form.controls).forEach((control) => {
    if (control instanceof FormGroup || control instanceof FormArray) {
      markFormGroupTouched(control); // Recursive call
    } else {
      control.markAsTouched();
    }
  });
}

export function convertUtcToKsaTime(utcDateTime: Date | string): Date {
  const utcDate = new Date(utcDateTime);

  // Ensure the input is treated as UTC and add 3 hours to convert to KSA time
  const ksaTime = new Date(utcDate.getTime() + 3 * 60 * 60 * 1000);

  return ksaTime;
}

// Format time string (HH:MM:SS) to 12-hour format
export function formatTimeTo12Hour(
  timeString: string,
  locale: 'en-US' | 'ar-EG' = 'en-US'
): string {
  if (!timeString) return '';

  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  // Always use 'en-US' to ensure numbers are Latin digits
  const formatted = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (locale === 'ar-EG') {
    return formatted.replace('AM', 'ص').replace('PM', 'م');
  }

  return formatted;
}

// Format Date object to 12-hour format
export function formatDateTo12Hour(date: Date, locale: 'en-US' | 'ar-EG' = 'en-US'): string {
  if (!date) return '';

  // Always use 'en-US' to ensure numbers are Latin digits
  const formatted = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (locale === 'ar-EG') {
    return formatted.replace('AM', 'ص').replace('PM', 'م');
  }

  return formatted;
}

export function formatSwipeTime(
  swipeTime: string | undefined,
  locale: 'en-US' | 'ar-EG' = 'en-US'
): { date: string; time: string } {
  if (!swipeTime) return { date: '', time: '' };

  const dateTime = new Date(swipeTime);
  const date = dateTime.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const time = dateTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (locale === 'ar-EG') {
    return {
      date: date.replace('AM', 'ص').replace('PM', 'م'),
      time: time.replace('AM', 'ص').replace('PM', 'م'),
    };
  }

  return { date, time };
}

export function formatDateToISO(date: Date | null): string | undefined {
  if (!date) return undefined;
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}T00:00:00`;
}

// Validator to check if the end date is after the start date(PASS START , END ==> IN BUILDING IN COMPONENT )
export function dateAfterValidator(startControlName: string, endControlName: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startControl = group.get(startControlName);
    const endControl = group.get(endControlName);

    if (!startControl || !endControl) return null;
    const start = startControl.value;
    const end = endControl.value;
    if (!start || !end) {
      if (endControl.hasError('beforeStart')) {
        const errors = { ...endControl.errors };
        delete errors['beforeStart'];
        endControl.setErrors(Object.keys(errors).length ? errors : null);
      }
      return null;
    }
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (endDate < startDate) {
      endControl.setErrors({ ...endControl.errors, beforeStart: true });
    } else {
      if (endControl.hasError('beforeStart')) {
        const errors = { ...endControl.errors };
        delete errors['beforeStart'];
        endControl.setErrors(Object.keys(errors).length ? errors : null);
      }
    }

    return null; // We don't need a group-level error here
  };
}

//Validator to check if the end time is after the start time
export function timeAfterValidator(startControlName: string, endControlName: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startControl = group.get(startControlName);
    const endControl = group.get(endControlName);

    if (!startControl || !endControl) return null;

    const start = startControl.value;
    const end = endControl.value;

    // لو واحد منهم فاضي → شيل الخطأ لو موجود
    if (!start || !end) {
      if (endControl.hasError('beforeStartTime')) {
        const errors = { ...endControl.errors };
        delete errors['beforeStartTime'];
        endControl.setErrors(Object.keys(errors).length ? errors : null);
      }
      return null;
    }

    const startTime = new Date(start);
    const endTime = new Date(end);

    if (endTime.getTime() < startTime.getTime()) {
      endControl.setErrors({
        ...endControl.errors,
        beforeStartTime: true,
      });
    } else {
      if (endControl.hasError('beforeStartTime')) {
        const errors = { ...endControl.errors };
        delete errors['beforeStartTime'];
        endControl.setErrors(Object.keys(errors).length ? errors : null);
      }
    }

    return null;
  };
}

export function handleAddValidationRequiredToggle(
  form: FormGroup,
  multiFieldName: string,
  textFieldName: string,
  otherValue: string = 'other'
): Subscription {
  const multiCtrl = form.get(multiFieldName)!;
  const textCtrl = form.get(textFieldName)!;

  // Only add / remove Validators.required and keep the control's other rules (e.g. notBlank,
  // max length). Removing used to drop every validator of a control that had required.
  const removeRequiredValidator = (ctrl: AbstractControl) => {
    ctrl.removeValidators(Validators.required);
    ctrl.updateValueAndValidity({ emitEvent: false });
  };

  const addRequiredValidator = (ctrl: AbstractControl) => {
    ctrl.addValidators(Validators.required);
    ctrl.updateValueAndValidity({ emitEvent: false });
  };
  // ================================

  const updateRequiredValidators = (selected: any[]) => {
    if (!Array.isArray(selected)) return;

    const hasOther = selected.some((s) => s.id === otherValue);
    if (hasOther && selected.length > 1) {
      selected = selected.filter((s) => s.id !== otherValue);
    }

    const otherSelected = selected.some((opt) => opt.id === otherValue);

    if (otherSelected) {
      addRequiredValidator(textCtrl);
      textCtrl.enable({ emitEvent: false });
      removeRequiredValidator(multiCtrl);
    } else {
      addRequiredValidator(multiCtrl);
      removeRequiredValidator(textCtrl);
      textCtrl.setValue(null, { emitEvent: false });
      textCtrl.disable({ emitEvent: false });
    }

    multiCtrl.updateValueAndValidity({ emitEvent: false });
    textCtrl.updateValueAndValidity({ emitEvent: false });
  };

  // ✅ نفذ مرة واحدة فوراً عند init / patch value
  updateRequiredValidators(multiCtrl.value);

  // ✅ ثم اشترك في valueChanges
  return multiCtrl.valueChanges.subscribe(updateRequiredValidators);
}

export function toggleRequiredValidationByFlag(
  requiredCtrls: (AbstractControl | null | undefined)[],
  optionalCtrls: (AbstractControl | null | undefined)[],
  flag: boolean
) {
  const removeRequired = (ctrl: AbstractControl | null | undefined) => {
    if (!ctrl) return;
    const currentValidators = ctrl.validator ? [ctrl.validator] : [];

    let validatorsArray: ValidatorFn[] = [];
    if (ctrl.validator) {
      const testControl = { value: null } as AbstractControl;
      currentValidators.forEach((v) => {
        const result = v(testControl);
        if (!(v === Validators.required)) {
          validatorsArray.push(v);
        }
      });
    }

    ctrl.setValidators(validatorsArray.length ? validatorsArray : null);
    ctrl.updateValueAndValidity({ emitEvent: false });
    ctrl.disable({ emitEvent: false });
  };

  const addRequired = (ctrl: AbstractControl | null | undefined) => {
    if (!ctrl) return;
    const validatorsArray: ValidatorFn[] = [];
    if (ctrl.validator) {
      validatorsArray.push(ctrl.validator);
    }
    validatorsArray.push(Validators.required);
    ctrl.setValidators(validatorsArray);
    ctrl.enable({ emitEvent: false });
    ctrl.updateValueAndValidity({ emitEvent: false });
  };

  if (flag) {
    requiredCtrls.forEach(addRequired);
    optionalCtrls.forEach(removeRequired);
  } else {
    optionalCtrls.forEach(addRequired);
    requiredCtrls.forEach(removeRequired);
  }
}
export function toggleRequired(ctrl: AbstractControl | null | undefined, isRequired: boolean) {
  if (!ctrl) return;

  if (isRequired) {
    ctrl.addValidators(Validators.required);
    ctrl.enable({ emitEvent: false });
  } else {
    ctrl.removeValidators(Validators.required);
    // اختياري: امسح القيمة والأخطاء لو بتظهر لك
    ctrl.setValue(null, { emitEvent: false });
    ctrl.setErrors(null);
    ctrl.disable({ emitEvent: false });
  }

  ctrl.updateValueAndValidity({ emitEvent: false });
}
export function setRequiredForControls(
  ctrls: (AbstractControl | null | undefined)[],
  required: boolean
) {
  ctrls.forEach((ctrl) => {
    if (!ctrl) return;

    if (required) {
      ctrl.addValidators(Validators.required);
    } else {
      ctrl.removeValidators(Validators.required);
    }

    ctrl.updateValueAndValidity({ emitEvent: false });
  });
}

/**
 * Same as `setRequiredForControls`, but a value made only of spaces also counts as empty
 * (e.g. a mandatory free-text "other" field).
 */
export function setTrimmedRequiredForControls(
  ctrls: (AbstractControl | null | undefined)[],
  required: boolean
) {
  ctrls.forEach((ctrl) => {
    if (!ctrl) return;

    if (required) {
      ctrl.addValidators(RequiredWithTrim);
    } else {
      ctrl.removeValidators(RequiredWithTrim);
    }

    ctrl.updateValueAndValidity({ emitEvent: false });
  });
}

export function setRequiredForControlsWithClearErrors(
  ctrls: (AbstractControl | null | undefined)[],
  required: boolean
) {
  ctrls.forEach((ctrl) => {
    if (!ctrl) return;

    if (required) {
      ctrl.addValidators(Validators.required);
    } else {
      ctrl.removeValidators(Validators.required);

      if (ctrl.hasError('required')) {
        const errors = ctrl.errors;
        if (errors) {
          delete errors['required'];
          ctrl.setErrors(Object.keys(errors).length ? errors : null);
        }
      }
    }

    ctrl.updateValueAndValidity({ emitEvent: false });
  });
}
export function markTouchedAndCheckValid(controls: AbstractControl[]): boolean {
  controls.forEach((ctrl) => ctrl.markAsTouched());
  return controls.every((ctrl) => ctrl.valid);
}

export function resetControls(form: FormGroup, controlNames: string[]): void {
  const resetObj: Record<string, any> = {};

  controlNames.forEach((name) => {
    const control = form.get(name);

    if (!control) return;

    resetObj[name] = null;

    control.markAsPristine();
    control.markAsUntouched();
  });

  form.patchValue(resetObj, { emitEvent: false });
}
export function rebuildOptionsLabels(
  options: any[],
  controlName: string,
  languageService: LanguageService,
  form: FormGroup
) {
  const lang = languageService.getCurrentLanguage();

  const rebuiltOptions = (options ?? []).map(x => ({
    ...x,
    label: lang === 'ar' ? x.lookupAr : x.lookupEn
  }));

  const ctrl = form.get(controlName);
  ctrl?.setValue([...(ctrl.value ?? [])]);
  return rebuiltOptions;
}


// toogle validation take many of field names and remve validatio
// clear validators from multiple controls
export function clearValidatorsIf(ctrls: AbstractControl[], condition: boolean) {
  if (condition) {
    ctrls.forEach((ctrl) => {
      ctrl.clearValidators();
      ctrl.updateValueAndValidity({ emitEvent: false });
    });
  }
}

// convert date to hijri

export function convertGregorianToHijriAsDate(date: Date | null): Date | null {
  if (!date) return null;
  const hijriMoment = moment(date).format('iYYYY/iMM/iDD');
  return moment(hijriMoment, 'iYYYY/iMM/iDD').toDate();
}

///

// #region convertDate
/**
 * Converts a date from one format to another, with support for both Gregorian and Hijri calendars.
 * This function uses the moment.js library and its moment-hijri plugin.
 *
 * @param {string | Date} dateThatWillBeConverted - The date to be converted. Can be a string
 * in a recognized format or a JavaScript Date object.
 * @param {'h' | 'g' | string} inputFormat - The format of the input date.
 * - 'g': Attempts to parse the date using a list of common Gregorian formats.
 * - 'h': Attempts to parse the date using a list of common Hijri formats.
 * - string: A specific moment.js format string (e.g., 'YYYY/MM/DD').
 * @param {string} [outputFormat='YYYY-MM-DD'] - The desired output format for the date string.
 * - 'g': Shortcut for the Gregorian format 'YYYY-MM-DD'.
 * - 'h': Shortcut for the Hijri format 'iYYYY-iMM-iDD'.
 * - Defaults to 'YYYY-MM-DD'.
 * - Any other string is treated as a moment.js format string.
 * @returns {string} The formatted date string. Returns an empty string ('') if the
 * input date is invalid, cannot be parsed, or an error occurs.
 *
 * @example
 * // Gregorian to Hijri using shortcuts
 * convertDate('2023-10-26', 'g', 'h');
 * // Returns: '1445-04-11'
 *
 * @example
 * // Hijri to Gregorian using shortcuts
 * convertDate('1445/04/11', 'h', 'g');
 * // Returns: '2023-10-26'
 *
 * @example
 * // Using a specific input format and a custom output format
 * convertDate('26/10/2023', 'DD/MM/YYYY', 'MMMM Do YYYY');
 * // Returns: 'October 26th 2023'
 *
 * @example
 * // Using a JavaScript Date object as input
 * const today = new Date('2023-10-26T12:00:00Z');
 * convertDate(today, 'g', 'DD-MM-YYYY');
 * // Returns: '26-10-2023'
 *
 * @example
 * // Using the default output format (YYYY-MM-DD)
 * convertDate('1445-04-11', 'h');
 * // Returns: '2023-10-26'
 *
 * @example
 * // Converting Hijri to a custom, verbose Hijri format
 * convertDate('1445-04-11', 'h', 'iD iMMMM iYYYY');
 * // Returns: '11 Rabi' II 1445'
 *
 * @example
 * // Auto-detecting a Gregorian format from the predefined list
 * convertDate('26 October 2023', 'g', 'YYYY/MM/DD');
 * // Returns: '2023/10/26'
 *
 * @example
 * // Handling invalid or unparseable dates gracefully
 * convertDate('not a real date', 'g');
 * // Returns: '' (and logs a warning to the console)
 *
 * @example
 * // Handling null or undefined input gracefully
 * convertDate(null, 'g');
 * // Returns: '' (and logs a warning to the console)
 */
import 'moment-hijri';
import { LanguageService } from '@core/services/shared/language.service';

export function convertDate(
  dateThatWillBeConverted: string | Date,
  inputFormat: 'h' | 'g' | string, // required
  outputFormat = 'YYYY-MM-DD'
): string {
  // 'h' maps to a standard Hijri format.
  if (outputFormat === 'h') outputFormat = 'iYYYY-iMM-iDD';
  // 'g' maps to a standard Gregorian format.
  if (outputFormat === 'g') outputFormat = 'YYYY-MM-DD';

  try {
    if (!dateThatWillBeConverted) {
      console.warn('⚠️ Missing "dateThatWillBeConverted" parameter.');
      return '';
    }

    moment.locale('en');

    const gregorianFormats = [
      'YYYY-MM-DD',
      'YYYY/MM/DD',
      'DD/MM/YYYY',
      'MM/DD/YYYY',
      'YYYYMMDD',
      'DD MMMM YYYY',
      'YYYY-MM-DD HH:mm:ss',
      'YYYY/MM/DD HH:mm:ss',
      'YYYY-MM-DD HH:mm',
      'YYYY/MM/DD HH:mm',
      'YYYY-MM-DDTHH:mm:ss',
      'YYYY-MM-DDTHH:mm:ssZ',
    ];

    const hijriFormats = [
      'iYYYY/iMM/iDD',
      'iDD-iMM-iYYYY',
      'iYYYYiMMiDD',
      'iDD iMMMM iYYYY',
      'iD iMMMM iYYYY',
      'iMMMM iD iYYYY',
      'iYYYY iMMMM iD',
      'iYYYY-iMM-iDD',
      'iDD/iMM/iYYYY',
      'iYYYY iMM iDD',
      'iYYYY.iMM.iDD',
      'iYYYY iMMMM',
      'iMMMM iYYYY',
    ];

    // تحويل الإدخال إلى string مع الوقت صفر
    const inputString =
      dateThatWillBeConverted instanceof Date
        ? moment(dateThatWillBeConverted).format('YYYY-MM-DD')
        : dateThatWillBeConverted;

    let parsedMoment: moment.Moment | null = null;

    if (inputFormat === 'g') {
      for (const format of gregorianFormats) {
        const tryParse = moment(inputString, format, true).startOf('day');
        if (tryParse.isValid()) {
          parsedMoment = tryParse;
          break;
        }
      }
    } else if (inputFormat === 'h') {
      for (const format of hijriFormats) {
        const tryParse = moment(inputString, format, true).startOf('day');
        if (tryParse.isValid()) {
          parsedMoment = tryParse;
          break;
        }
      }
    } else {
      parsedMoment = moment(inputString, inputFormat, true).startOf('day');
    }

    if (!parsedMoment || !parsedMoment.isValid()) {
      console.warn(`⚠️ Could not parse date "${inputString}" with given or inferred formats.`);
      return '';
    }

    return parsedMoment.format(outputFormat);
  } catch (error) {
    console.error('❌ Error during date conversion:', error);
    return '';
  }
}

export function toTimeDate(v?: unknown): Date | null {
  if (!v) return null;

  // لو أصلاً Date
  if (v instanceof Date && !isNaN(v.getTime())) {
    const h = v.getHours();
    const m = v.getMinutes();
    const s = v.getSeconds();
    return new Date(1970, 0, 1, h, m, s, 0); // نثبّت التاريخ علي يوم ثابت
  }

  const s = String(v).trim();

  // ✅ لو ISO full datetime: "2025-11-07T22:55:06.517"
  const iso = new Date(s);
  if (!isNaN(iso.getTime())) {
    const h = iso.getHours();
    const m = iso.getMinutes();
    const sec = iso.getSeconds();
    return new Date(1970, 0, 1, h, m, sec, 0);
  }

  // ✅ 24h HH:mm
  if (/^\d{2}:\d{2}$/.test(s)) {
    return new Date(`1970-01-01T${s}:00`);
  }

  // ✅ 24h HH:mm:ss
  if (/^\d{2}:\d{2}:\d{2}$/.test(s)) {
    return new Date(`1970-01-01T${s}`);
  }

  // ✅ 12h h:mm AM/PM
  const m = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (m) {
    let hh = +m[1] % 12;
    if (m[3].toUpperCase() === 'PM') hh += 12;
    const mm = m[2];
    return new Date(`1970-01-01T${hh.toString().padStart(2, '0')}:${mm}:00`);
  }

  return null;
}
export function timeOnlyToDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const [hh, mm, ss = '0'] = value.split(':');
  const d = new Date();
  d.setHours(+hh, +mm, +ss, 0);
  return d;
}

export function dateToTimeOnlyString(value: Date | null | undefined): string | null {
  if (!value) return null;
  const hh = value.getHours().toString().padStart(2, '0');
  const mm = value.getMinutes().toString().padStart(2, '0');
  const ss = value.getSeconds().toString().padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

// The local stub for `moment` was removed so the imported `moment` from 'moment' is used.
// #endregi

// #endregi

export function formatDateToUtcMidnightISO(date: Date | null): string | undefined {
  if (!date) return undefined;

  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();

  // force UTC midnight for the SAME calendar day
  return new Date(Date.UTC(y, m, d, 0, 0, 0)).toISOString(); // ...T00:00:00.000Z
}
export function parseServerDateAsLocalDateOnly(value: string): Date | null {
  if (!value) return null;
  // take only YYYY-MM-DD
  const [y, m, d] = value.substring(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d); // local date at midnight
}
export function parseServerDateAsLocalDateOnlyV2(value: unknown): Date | null {
  if (value == null) return null;

  // لو already Date
  if (value instanceof Date) {
    if (isNaN(value.getTime())) return null;
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  // لو string
  if (typeof value === 'string') {
    const s = value.trim();
    if (!s) return null;

    // خذ أول 10 chars لو ISO
    const datePart = s.length >= 10 ? s.slice(0, 10) : s;

    // يدعم "YYYY-MM-DD"
    const parts = datePart.split('-');
    if (parts.length !== 3) {
      // fallback: جرّب Date parsing
      const d = new Date(s);
      if (isNaN(d.getTime())) return null;
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }

    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);

    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;

    return new Date(y, m - 1, d);
  }

  // لو object جايلك بالشكل { year, month, day } (أحيانًا بعض libs)
  if (typeof value === 'object') {
    const v: any = value;
    if (Number.isFinite(v.year) && Number.isFinite(v.month) && Number.isFinite(v.day)) {
      return new Date(v.year, v.month - 1, v.day);
    }
  }

  return null;
}
export type StatusStyle = { badge: string; dot: string };
export type EnumLike = Record<string, string | number>;

export function resolveStatusStyle(
  statusId: number,
  STATUS_ENUM: EnumLike,
  underProcessingStatuses: number[]
): StatusStyle {
  if (underProcessingStatuses.includes(statusId)) {
    return { badge: 'badge-blue', dot: 'dot-blue' };
  }

  const v = (key: string) => Number(STATUS_ENUM[key]);

  switch (statusId) {
    case v('PendingCompletionOfRequirements'):
      return { badge: 'badge-red', dot: 'dot-red' };
    case v('PendingInvoicePayment'):
      return { badge: 'badge-orange', dot: 'dot-orange' };
    case v('LicenseIssued'):
      return { badge: 'badge-green', dot: 'dot-green' };
    case v('RequestClosedPaymentInvoiceExpired'):
      return { badge: 'badge-gray', dot: 'dot-gray' };
    case v('RequestRejected'):
      return { badge: 'badge-red', dot: 'dot-red' };
    case v('Draft'):
    default:
      return { badge: 'badge-gray', dot: 'dot-gray' };
  }
}

export function saudiDocumentValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const form = control.parent;
    if (!form) return null;

    const documentTypeId = form.get('fkDocumentTypeId')?.value;
    const nationalityId = form.get('fkNationalityId')?.value;
    const documentNumber = control.value;

    // لو مفيش قيمة، الـ required validator هيتعامل معاها
    if (!documentNumber || !documentTypeId) return null;

    // أنماط التحقق
    const patterns = {
      // الهوية الوطنية السعودية - تبدأ بـ 1 وعشرة أرقام
      saudiNationalId: /^1\d{9}$/,
      // هوية المقيم (الإقامة) - تبدأ بـ 2 وعشرة أرقام
      iqama: /^2\d{9}$/,
      // جواز السفر - حروف وأرقام (6-9 خانات)
      passport: /^[A-Za-z0-9]{6,9}$/,
      // هوية خليجية (غير سعودية) - أرقام فقط (8-15 خانة)
      gccNationalId: /^\d{8,15}$/,
    };

    const isSaudi = nationalityId === SAUDI_NATIONALITY_ID;
    const isGCC = GCC_NATIONALITY_IDS.includes(nationalityId);
    const isForeigner = !isGCC; // أجنبي = ليس من دول الخليج

    let isValid = true;
    let errorKey = '';

    switch (documentTypeId) {
      // =============== هوية وطنية (72) ===============
      case DOCUMENT_TYPE_IDS.NATIONAL_ID:
        if (isSaudi) {
          // سعودي: الهوية تبدأ بـ 1
          isValid = patterns.saudiNationalId.test(documentNumber);
          errorKey = 'invalidSaudiNationalId';
        } else if (isGCC) {
          // خليجي (غير سعودي): هوية وطنية لبلده
          isValid = patterns.gccNationalId.test(documentNumber);
          errorKey = 'invalidGccNationalId';
        } else {
          // أجنبي: لا يمكنه استخدام الهوية الوطنية
          isValid = false;
          errorKey = 'nationalIdNotForForeigners';
        }
        break;

      // =============== إقامة (73) ===============
      case DOCUMENT_TYPE_IDS.IQAMA:
        if (isSaudi) {
          // السعودي لا يحتاج إقامة
          isValid = false;
          errorKey = 'iqamaNotForSaudis';
        } else if (isGCC) {
          // الخليجي لا يحتاج إقامة في السعودية (عادةً)
          // لكن ممكن يكون عنده إقامة، فنتحقق من الرقم
          isValid = patterns.iqama.test(documentNumber);
          errorKey = 'invalidIqama';
        } else {
          // أجنبي: إقامة تبدأ بـ 2
          isValid = patterns.iqama.test(documentNumber);
          errorKey = 'invalidIqama';
        }
        break;

      // =============== جواز سفر (71) ===============
      case DOCUMENT_TYPE_IDS.PASSPORT:
        // جواز السفر متاح للجميع
        isValid = patterns.passport.test(documentNumber);
        errorKey = 'invalidPassport';
        break;

      default:
        isValid = true;
    }

    return isValid ? null : { [errorKey]: true };
  };
}

/**
 * The portal calendar is switched off for modification requests. A modification
 * loaded from a draft, or returned for completion of requirements, can still hold
 * the calendar data it was saved with, so its payload clears it explicitly.
 */
export function clearCalendarData<T extends object>(declaration: T | undefined): T | undefined {
  if (!declaration) return declaration;
  return {
    ...declaration,
    addedToElectronicPortalCalendar: false,
    calenderDocs: [],
    calenderDeclaration: false,
  };
}
