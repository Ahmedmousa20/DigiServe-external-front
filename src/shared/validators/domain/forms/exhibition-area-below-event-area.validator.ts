import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { isBlank } from './form-validator-utils';

/**
 * Summit wizards (conference, consumer forum, commercial forum): the accompanying exhibition's
 * rented area (participation step) must be strictly less than the event's rented area (venue step).
 *
 * The event area lives in another step's form, so it is read through a getter at validation time.
 * Errors are set on the exhibition area control itself so they show under the field and make the
 * step invalid, which sends the user to that step on submit.
 */
export const EXHIBITION_AREA_ERROR_KEYS = {
  EXCEEDS: 'exhibitionAreaExceedsEventArea',
  EQUALS: 'exhibitionAreaEqualsEventArea',
} as const;

export function exhibitionAreaBelowEventAreaValidator(getEventArea: () => unknown): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const eventArea = getEventArea();
    if (isBlank(control.value) || isBlank(eventArea)) return null;

    const exhibition = Number(control.value);
    const event = Number(eventArea);
    if (isNaN(exhibition) || isNaN(event) || event <= 0) return null;

    if (exhibition > event) return { [EXHIBITION_AREA_ERROR_KEYS.EXCEEDS]: true };
    if (exhibition === event) return { [EXHIBITION_AREA_ERROR_KEYS.EQUALS]: true };
    return null;
  };
}

/** Getter per control, so the validator is added once even though step components are re-created. */
const eventAreaGetters = new WeakMap<AbstractControl, { get: () => unknown }>();

/**
 * Adds the validator to `control` (once per control) and re-validates it against the current event
 * area. Call from the step's ngOnInit: the event area may have changed in the venue step since the
 * last visit, and on submit the stepper sets every step up again before checking the forms.
 */
export function bindExhibitionAreaBelowEventArea(
  control: AbstractControl | null | undefined,
  getEventArea: () => unknown
): void {
  if (!control) return;

  const holder = eventAreaGetters.get(control);
  if (holder) {
    holder.get = getEventArea;
  } else {
    const newHolder = { get: getEventArea };
    eventAreaGetters.set(control, newHolder);
    control.addValidators(exhibitionAreaBelowEventAreaValidator(() => newHolder.get()));
  }
  control.updateValueAndValidity({ emitEvent: false });
}
