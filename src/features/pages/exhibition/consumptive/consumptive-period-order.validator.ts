import { ValidationErrors, ValidatorFn } from '@angular/forms';

export function isReversedConsumptivePeriod(
  start: Date | string | null | undefined,
  end: Date | string | null | undefined
): boolean {
  if (!start || !end) return false;
  return new Date(end).setHours(0, 0, 0, 0) < new Date(start).setHours(0, 0, 0, 0);
}

export const consumptivePeriodOrderValidator: ValidatorFn = (form) => {
  const dateChange = form.get('isDateChanged');
  if (!form.get('isEventHeldOnSeparateDays')?.value || (dateChange && !dateChange.value)) {
    return null;
  }

  const errors: ValidationErrors = {};
  if (
    isReversedConsumptivePeriod(
      form.get('issueDateGregorianForConsumptiveDates')?.value,
      form.get('dueDateGregorianForConsumptiveDates')?.value
    )
  ) {
    errors['reversedPendingPeriod'] = true;
  }

  const periods = form.get('consumptiveDates')?.value;
  if (
    Array.isArray(periods) &&
    periods.some((period) =>
      isReversedConsumptivePeriod(period?.issueDateGregorian, period?.dueDateGregorian)
    )
  ) {
    errors['reversedSavedPeriod'] = true;
  }

  return Object.keys(errors).length ? errors : null;
};
