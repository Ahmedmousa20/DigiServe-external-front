import { AbstractControl, ValidationErrors, Validators } from '@angular/forms';

const originalRequired = Validators.required;

export function RequiredWithTrim(
  control: AbstractControl
): ValidationErrors | null {

  const original = originalRequired(control);
  if (original) {
    return original;
  }
  const value = control.value;
  if (typeof value === 'string') {
    const cleaned = value.replace(/[\s\u00A0]+/g, '');
    if (cleaned.length === 0) {
      return { required: true };
    }
  }

  return null;
}
