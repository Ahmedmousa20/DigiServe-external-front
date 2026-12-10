import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { VALIDATION_ERROR_KEYS } from './validation-patterns';

/**
 * Cross-field validators that validate relationships between multiple form controls
 * These validators operate on FormGroup level and validate business rules across fields
 */

//#region Utility Functions

function isBlank(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim().length === 0)
  );
}

function getChild(group: AbstractControl, name: string): AbstractControl | null {
  return group.get(name) ?? null;
}

//#endregion

//#region Date/Time Validators

/**
 * Validates that 'from' date is before 'to' date
 */
export function dateRangeValidator(fromKey: string, toKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const fromControl = getChild(group, fromKey);
    const toControl = getChild(group, toKey);

    if (!fromControl?.value || !toControl?.value) {
      return null; // Let individual field validators handle empty values
    }

    const fromDate = new Date(fromControl.value);
    const toDate = new Date(toControl.value);

    return fromDate >= toDate 
      ? { [VALIDATION_ERROR_KEYS.DATE_RANGE]: { from: fromDate, to: toDate } } 
      : null;
  };
}

/**
 * Validates that 'from' time is before 'to' time
 */
export function timeRangeValidator(fromKey: string, toKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const fromControl = getChild(group, fromKey);
    const toControl = getChild(group, toKey);

    if (!fromControl?.value || !toControl?.value) {
      return null;
    }

    const from = new Date(fromControl.value);
    const to = new Date(toControl.value);

    // Reset seconds for time comparison
    from.setSeconds(0, 0);
    to.setSeconds(0, 0);

    return from >= to 
      ? { [VALIDATION_ERROR_KEYS.TIME_RANGE]: { from: fromControl.value, to: toControl.value } } 
      : null;
  };
}

/**
 * Validates that a date is at least N days from today
 */
export function minDaysFromTodayValidator(dateKey: string, minDays: number): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const dateControl = getChild(group, dateKey);
    
    if (!dateControl?.value) {
      return null;
    }

    const selectedDate = new Date(dateControl.value);
    const today = new Date();
    const minAllowedDate = new Date(today.getTime() + (minDays * 24 * 60 * 60 * 1000));

    // Reset time for date comparison
    selectedDate.setHours(0, 0, 0, 0);
    minAllowedDate.setHours(0, 0, 0, 0);

    return selectedDate < minAllowedDate 
      ? { minDaysFromToday: { minDays, selectedDate, minAllowedDate } } 
      : null;
  };
}

/**
 * Validates that end date is within a specific window from start date
 */
export function dateWindowValidator(startKey: string, endKey: string, maxDays: number): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startControl = getChild(group, startKey);
    const endControl = getChild(group, endKey);

    if (!startControl?.value || !endControl?.value) {
      return null;
    }

    const startDate = new Date(startControl.value);
    const endDate = new Date(endControl.value);
    const maxAllowedDate = new Date(startDate.getTime() + (maxDays * 24 * 60 * 60 * 1000));

    if (endDate < startDate) {
      return { dateWindow: { reason: 'endBeforeStart', startDate, endDate } };
    }

    if (endDate > maxAllowedDate) {
      return { dateWindow: { reason: 'endAfterMax', maxDays, startDate, endDate, maxAllowedDate } };
    }

    return null;
  };
}

//#endregion

//#region Field Matching Validators

/**
 * Validates that two fields have matching values (e.g., password confirmation)
 */
export function fieldMatchValidator(field1Key: string, field2Key: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const field1Control = getChild(group, field1Key);
    const field2Control = getChild(group, field2Key);

    if (!field1Control?.value || !field2Control?.value) {
      return null;
    }

    return field1Control.value === field2Control.value 
      ? null 
      : { [VALIDATION_ERROR_KEYS.MISMATCH]: { field1: field1Key, field2: field2Key } };
  };
}

//#endregion

//#region Conditional Validators

/**
 * Validates that a field is required when another field has a specific value
 */
export function requiredWhenValidator(targetKey: string, conditionKey: string, conditionValue: any): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const targetControl = getChild(group, targetKey);
    const conditionControl = getChild(group, conditionKey);

    if (!conditionControl) {
      return null;
    }

    const shouldBeRequired = conditionControl.value === conditionValue;

    if (shouldBeRequired && isBlank(targetControl?.value)) {
      return { [VALIDATION_ERROR_KEYS.REQUIRED]: { conditionalOn: conditionKey, conditionValue } };
    }

    return null;
  };
}

/**
 * Validates that a field is required when another field is not blank
 */
export function requiredWhenNotBlankValidator(targetKey: string, conditionKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const targetControl = getChild(group, targetKey);
    const conditionControl = getChild(group, conditionKey);

    if (!conditionControl) {
      return null;
    }

    const shouldBeRequired = !isBlank(conditionControl.value);

    if (shouldBeRequired && isBlank(targetControl?.value)) {
      return { [VALIDATION_ERROR_KEYS.REQUIRED]: { conditionalOn: conditionKey } };
    }

    return null;
  };
}

//#endregion

//#region Relational Validators

/**
 * Validates that a child entity belongs to the selected parent entity
 * Generic validator for hierarchical relationships (region -> city -> location)
 */
export function belongsToParentValidator(
  childKey: string, 
  parentKey: string, 
  relationshipName: string
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const childControl = getChild(group, childKey);
    const parentControl = getChild(group, parentKey);

    if (!childControl?.value || !parentControl?.value) {
      return null;
    }

    // This is a placeholder for the actual validation logic
    // In a real scenario, you would check the relationship via a service or lookup
    // For now, we assume the relationship is valid if both values exist
    
    // Example implementation would be:
    // const isValid = await this.relationshipService.validateRelationship(
    //   parentControl.value, 
    //   childControl.value, 
    //   relationshipName
    // );
    
    // return isValid ? null : { 
    //   invalidRelationship: { 
    //     parent: parentKey, 
    //     child: childKey, 
    //     relationship: relationshipName 
    //   } 
    // };

    return null;
  };
}

//#endregion

//#region Export Constants

export const CROSS_FIELD_VALIDATORS = {
  // Date/Time validators
  dateRange: dateRangeValidator,
  timeRange: timeRangeValidator,
  minDaysFromToday: minDaysFromTodayValidator,
  dateWindow: dateWindowValidator,
  
  // Field matching validators
  fieldMatch: fieldMatchValidator,
  
  // Conditional validators
  requiredWhen: requiredWhenValidator,
  requiredWhenNotBlank: requiredWhenNotBlankValidator,
  
  // Relational validators
  belongsToParent: belongsToParentValidator,
} as const;

//#endregion