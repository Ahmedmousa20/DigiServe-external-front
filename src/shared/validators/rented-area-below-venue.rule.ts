import { AbstractControl, FormGroup, ValidatorFn } from '@angular/forms';
import { lessThanValue } from './less-than-value.validator';

// One rule per rented-area control, so setting a wizard step up again does not stack validators
const rulesByControl = new WeakMap<AbstractControl, ValidatorFn>();

/**
 * Summit participants steps: the accompanying exhibition's rented area must be less than the
 * event's rented area entered in the host venue step (`amountOfRentedSpace`, permanent locations
 * only). Errors with `notLessThanLimit`. The venue value is read on every check from the venue
 * step's form, which lives as long as the wizard. Call it from the step's ngOnInit.
 */
export function addRentedAreaBelowVenueRule(
  rentedArea: AbstractControl | null | undefined,
  venueForm: FormGroup | null | undefined
): void {
  if (!rentedArea || !venueForm) return;
  let rule = rulesByControl.get(rentedArea);
  if (!rule) {
    rule = lessThanValue(() => venueForm.get('amountOfRentedSpace')?.value);
    rulesByControl.set(rentedArea, rule);
  }
  if (!rentedArea.hasValidator(rule)) rentedArea.addValidators(rule);
  // the venue area may have changed since the step was last set up
  rentedArea.updateValueAndValidity({ emitEvent: false });
}
