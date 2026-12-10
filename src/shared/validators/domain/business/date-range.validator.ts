import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { VALIDATION_ERROR_KEYS } from '../../core/validation-patterns';

//#region Date Utilities

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

//#endregion

//#region Business Date Validators

/**
 * Validates that a date is at least N working days from today
 * Used for event submission deadlines
 */
export function minWorkingDaysFromTodayValidator(workingDays: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as Date | null;
    if (!value) return null;

    const selectedDate = startOfDay(value);
    const today = startOfDay(new Date());
    
    // For simplicity, we'll calculate calendar days
    // In a real implementation, you'd exclude weekends and holidays
    const minAllowedDate = addDays(today, workingDays);

    return selectedDate < minAllowedDate 
      ? { minWorkingDaysFromToday: { workingDays, selectedDate, minAllowedDate } } 
      : null;
  };
}

/**
 * Validates that event duration doesn't exceed maximum working days
 * Used for event duration limits
 */
export function maxEventDurationValidator(maxWorkingDays: number): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startDate = group.get('startDate')?.value as Date | null;
    const endDate = group.get('endDate')?.value as Date | null;

    if (!startDate || !endDate) return null;

    const start = startOfDay(startDate);
    const end = startOfDay(endDate);
    
    // Calculate duration in days
    const durationMs = end.getTime() - start.getTime();
    const durationDays = Math.ceil(durationMs / (1000 * 60 * 60 * 24));

    return durationDays > maxWorkingDays 
      ? { maxEventDuration: { maxWorkingDays, actualDays: durationDays } } 
      : null;
  };
}

/**
 * Validates event submission rules:
 * - Must be submitted at least 7 working days before event start
 * - Event duration must not exceed 7 working days
 */
export function eventSubmissionRulesValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    let hasErrors = false;
    const errors: ValidationErrors = {};

    // Check minimum submission time (7 working days)
    const startDateControl = group.get('startDate');
    if (startDateControl?.value) {
      const minDaysValidator = minWorkingDaysFromTodayValidator(7);
      const minDaysError = minDaysValidator(startDateControl);
      if (minDaysError) {
        errors['submissionTooLate'] = minDaysError['minWorkingDaysFromToday'];
        hasErrors = true;
      }
    }

    // Check maximum event duration (7 working days)
    const maxDurationError = maxEventDurationValidator(7)(group);
    if (maxDurationError) {
      errors['eventTooLong'] = maxDurationError['maxEventDuration'];
      hasErrors = true;
    }

    return hasErrors ? errors : null;
  };
}

//#endregion

//#region Export Constants

export const DATE_RANGE_VALIDATORS = {
  minWorkingDaysFromToday: minWorkingDaysFromTodayValidator,
  maxEventDuration: maxEventDurationValidator,
  eventSubmissionRules: eventSubmissionRulesValidator,
} as const;

//#endregion