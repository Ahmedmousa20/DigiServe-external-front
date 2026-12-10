import { ValidatorFn } from '@angular/forms';

export function previousEventsCountValidator(
  occurrencesControl: string,
  eventsControl: string,
  errorKey: string
): ValidatorFn {
  return (form) => {
    const occurrences = form.get(occurrencesControl);
    if (form.get('isRepeated')?.value !== true || !occurrences || occurrences.disabled) {
      return null;
    }

    if (occurrences.value == null || occurrences.value === '') return null;
    const expectedCount = Number(occurrences.value);
    if (!Number.isFinite(expectedCount) || expectedCount < 0) return null;

    const events = form.get(eventsControl)?.value;
    const actualCount = Array.isArray(events) ? events.length : 0;
    return actualCount === expectedCount ? null : { [errorKey]: true };
  };
}
