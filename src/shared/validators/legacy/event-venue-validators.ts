import { AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';

/**
 * Dynamic form validators for Event Venue form
 * These validators handle all business logic dynamically through the form
 */

/**
 * Validates that a value is not zero (for required numeric fields)
 */
export function notZeroValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === undefined || control.value === '') {
      return null; // Let required validator handle null/undefined/empty
    }
    
    const value = Number(control.value);
    return value === 0 ? { notZero: { value: control.value } } : null;
  };
}

/**
 * Validates that an array is not empty (for hall IDs)
 */
export function notEmptyArrayValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // Let required validator handle null/undefined
    }
    
    if (!Array.isArray(control.value)) {
      return { notArray: { value: control.value } };
    }
    
    return control.value.length === 0 ? { emptyArray: { value: control.value } } : null;
  };
}

/**
 * Validates that a numeric value is positive (greater than 0)
 */
export function positiveNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === undefined || control.value === '') {
      return null; // Let required validator handle empty values
    }
    
    const value = Number(control.value);
    if (isNaN(value)) {
      return { invalidNumber: { value: control.value } };
    }
    
    return value <= 0 ? { notPositive: { value: control.value } } : null;
  };
}

/**
 * Cross-field validator to ensure city belongs to selected region
 */
export function cityBelongsToRegionValidator(): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    if (!formGroup || typeof formGroup.get !== 'function') {
      return null;
    }

    const regionId = formGroup.get('fkRegionId')?.value;
    const cityId = formGroup.get('fkCityId')?.value;

    // If no region or city selected, let individual field validators handle it
    if (!regionId || !cityId) {
      return null;
    }

    // This is a placeholder for the actual validation logic
    // In a real scenario, you would check if the city belongs to the region
    // For now, we'll assume it's valid if both are selected
    return null;
  };
}

/**
 * Cross-field validator to ensure location belongs to selected city
 */
export function locationBelongsToCityValidator(): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    if (!formGroup || typeof formGroup.get !== 'function') {
      return null;
    }

    const cityId = formGroup.get('fkCityId')?.value;
    const locationId = formGroup.get('fkLocationId')?.value;

    // If no city or location selected, let individual field validators handle it
    if (!cityId || !locationId) {
      return null;
    }

    // This is a placeholder for the actual validation logic
    return null;
  };
}

/**
 * Cross-field validator to ensure halls belong to selected location
 */
export function hallsBelongToLocationValidator(): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    if (!formGroup || typeof formGroup.get !== 'function') {
      return null;
    }

    const locationId = formGroup.get('fkLocationId')?.value;
    const hallIds = formGroup.get('hallIds')?.value;

    // If no location selected or no halls, let individual field validators handle it
    if (!locationId || !hallIds || !Array.isArray(hallIds) || hallIds.length === 0) {
      return null;
    }

    // This is a placeholder for the actual validation logic
    return null;
  };
}

/**
 * Validator to ensure halls are only required for certain location categories (e.g., Hotels)
 */
export function conditionalHallsValidator(): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    if (!formGroup || typeof formGroup.get !== 'function') {
      return null;
    }

    const locationCategoryId = formGroup.get('fkLocationCategoryId')?.value;
    const hallIds = formGroup.get('hallIds')?.value;

    // If location category is Hotels (id: 2), halls are required
    if (locationCategoryId === 2) {
      if (!hallIds || !Array.isArray(hallIds) || hallIds.length === 0) {
        return { hallsRequiredForHotels: true };
      }
    }

    return null;
  };
}

/**
 * Error messages for the custom validators
 */
export const EVENT_VENUE_ERROR_MESSAGES = {
  REGION_ID_IS_REQUIRED: 'المنطقة مطلوبة',
  CITY_ID_IS_REQUIRED: 'المدينة مطلوبة', 
  LOCATION_CATEGORY_ID_IS_REQUIRED: 'تصنيف الموقع مطلوب',
  LOCATION_ID_IS_REQUIRED: 'اسم الموقع مطلوب',
  AMOUNT_OF_RENTED_AREA_IS_REQUIRED: 'مقدار المساحة المستأجرة مطلوب',
  NUMBER_OF_REGIONS_IS_REQUIRED: 'عدد المناطق مطلوب',
  HALL_IDS_IS_REQUIRED: 'يجب اختيار قاعة واحدة على الأقل',
  NOT_ZERO: 'القيمة يجب أن تكون أكبر من صفر',
  NOT_POSITIVE: 'القيمة يجب أن تكون موجبة',
  EMPTY_ARRAY: 'يجب اختيار عنصر واحد على الأقل',
  INVALID_NUMBER: 'يجب إدخال رقم صحيح',
  HALLS_REQUIRED_FOR_HOTELS: 'يجب اختيار قاعة واحدة على الأقل للفنادق',
  CITY_NOT_IN_REGION: 'المدينة المحددة لا تنتمي للمنطقة المختارة',
  LOCATION_NOT_IN_CITY: 'الموقع المحدد لا ينتمي للمدينة المختارة',
  HALLS_NOT_IN_LOCATION: 'القاعات المحددة لا تنتمي للموقع المختار'
};