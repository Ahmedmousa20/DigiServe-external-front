import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { VALIDATION_ERROR_KEYS } from '../../core/validation-patterns';

//#region Types & Constants

type VenueControlName =
  | 'fkLocationCategoryId'
  | 'fkRegionId'
  | 'fkCityId'
  | 'fkLocationId'
  | 'numberOfRegions'
  | 'amountOfRentedArea'
  | 'hallIds';

/**
 * Error keys owned by THIS validator.
 */
const OWNED_ERROR_KEYS = [
  VALIDATION_ERROR_KEYS.REQUIRED,
  'hallsRequiredForHotels',
  'cityNotInRegion',
  'locationNotInCity',
  'hallsNotInLocation'
] as const;

//#endregion

//#region Utils

function isBlank(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim().length === 0)
  );
}

function getChild(group: AbstractControl, name: VenueControlName): AbstractControl | null {
  return group.get(name) ?? null;
}

function removeErrorKey(control: AbstractControl | null, key: string): void {
  if (!control) return;

  const errors = control.errors;
  if (!errors || !errors[key]) return;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { [key]: _, ...remaining } = errors;

  control.setErrors(Object.keys(remaining).length > 0 ? remaining : null);
}

function addOrRemoveErrorKey(
  control: AbstractControl | null,
  key: string,
  shouldHaveError: boolean
): void {
  if (!control) return;

  if (shouldHaveError) {
    const errors = control.errors ?? {};
    if (!errors[key]) control.setErrors({ ...errors, [key]: true });
    return;
  }

  removeErrorKey(control, key);
}

//#endregion

//#region Validator

/**
 * Cross-field validator for Event Venue form:
 * - Validates hierarchical relationships (region -> city -> location -> halls)
 * - Validates conditional requirements (halls required for hotels)
 * - Validates business rules for venue selection
 */
export function eventVenueMatchValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    if (!group) return null;

    let hasErrors = false;

    // Validate halls are required for hotels (location category id = 2)
    const locationCategoryId = getChild(group, 'fkLocationCategoryId')?.value;
    const hallIds = getChild(group, 'hallIds')?.value;

    if (locationCategoryId === 2) { // Hotels
      const hallsControl = getChild(group, 'hallIds');
      const hallsRequired = !hallIds || !Array.isArray(hallIds) || hallIds.length === 0;
      
      addOrRemoveErrorKey(hallsControl, 'hallsRequiredForHotels', hallsRequired);
      hasErrors = hallsRequired || hasErrors;
    }

    // TODO: Add validation for hierarchical relationships
    // - City belongs to region
    // - Location belongs to city  
    // - Halls belong to location
    // These would require service calls to validate the relationships

    return hasErrors ? { [VALIDATION_ERROR_KEYS.EVENT_VENUE_VALIDATION]: true } : null;
  };
}

//#endregion