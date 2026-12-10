import { AbstractControl } from '@angular/forms';

/**
 * Shared utilities for form validators
 * Reusable functions to avoid code duplication across validators
 */

//#region Type Definitions

export type FormControlName = string;

//#endregion

//#region Utility Functions

/**
 * Check if a value is blank (null, undefined, empty string, or empty array)
 */
export function isBlank(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim().length === 0) ||
    (Array.isArray(value) && value.length === 0)
  );
}

/**
 * Get a child control from a form group
 */
export function getChild(group: AbstractControl, name: FormControlName): AbstractControl | null {
  return group.get(name) ?? null;
}

/**
 * Remove a specific error key from a control while preserving other errors
 */
export function removeErrorKey(control: AbstractControl | null, key: string): void {
  if (!control) return;

  const errors = control.errors;
  if (!errors || !errors[key]) return;

  // Remove key while preserving other error keys.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { [key]: _, ...remaining } = errors;

  control.setErrors(Object.keys(remaining).length > 0 ? remaining : null);
}

/**
 * Add or remove an error key from a control
 */
export function addOrRemoveErrorKey(
  control: AbstractControl | null,
  key: string,
  shouldHaveError: boolean,
  errorValue?: any
): void {
  if (!control) return;

  if (shouldHaveError) {
    const errors = control.errors ?? {};
    if (!errors[key]) {
      control.setErrors({ ...errors, [key]: errorValue || true });
    }
    return;
  }

  removeErrorKey(control, key);
}

/**
 * Clear specific error keys from multiple form controls
 */
export function clearOwnedErrors(
  group: AbstractControl, 
  fields: FormControlName[], 
  errorKeys: readonly string[]
): void {
  for (const field of fields) {
    const control = getChild(group, field);
    for (const key of errorKeys) {
      removeErrorKey(control, key);
    }
  }
}

//#endregion

//#region Registry Pattern Utilities

/**
 * Utility function to create singleton registries
 */
export function createSingletonRegistry<T>(
  registryClass: new () => T,
  key: string
): T {
  const instances = (globalThis as any).__validatorRegistries = 
    (globalThis as any).__validatorRegistries || new Map();
  
  if (!instances.has(key)) {
    instances.set(key, new registryClass());
  }
  return instances.get(key);
}

//#endregion

//#region Common Validation Patterns

/**
 * Validate that a numeric value is within a range
 */
export function validateNumericRange(
  value: unknown,
  min?: number,
  max?: number
): { isValid: boolean; actualValue?: number } {
  if (isBlank(value)) {
    return { isValid: true }; // Let required validator handle empty values
  }

  const numValue = Number(value);
  if (isNaN(numValue)) {
    return { isValid: false };
  }

  const withinMin = min === undefined || numValue >= min;
  const withinMax = max === undefined || numValue <= max;

  return {
    isValid: withinMin && withinMax,
    actualValue: numValue
  };
}

/**
 * Validate that an array has a minimum length
 */
export function validateArrayMinLength(
  value: unknown,
  minLength: number = 1
): { isValid: boolean; actualLength?: number } {
  if (isBlank(value)) {
    return { isValid: true }; // Let required validator handle empty values
  }

  if (!Array.isArray(value)) {
    return { isValid: false };
  }

  return {
    isValid: value.length >= minLength,
    actualLength: value.length
  };
}

//#endregion