import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function fromBeforeToValidator(
  from: string,
  to: string
): ValidatorFn {
  return (form: AbstractControl): ValidationErrors | null => {

    const fromCtrl = form.get(from);
    const toCtrl = form.get(to);

    if (!fromCtrl || !toCtrl) return null;

    const fromValue = fromCtrl.value;
    const toValue = toCtrl.value;

    if (!fromValue || !toValue) return null;

    const fromTime = new Date(fromValue).getTime();
    const toTime = new Date(toValue).getTime();

    const diff = toTime - fromTime;

    const errorKey = 'invalidTimeRange';

    const fromErrors = { ...(fromCtrl.errors || {}) };
    const toErrors = { ...(toCtrl.errors || {}) };

    delete fromErrors[errorKey];
    delete toErrors[errorKey];

    if (diff < 60000) {

      fromErrors[errorKey] = true;
      toErrors[errorKey] = true;

      fromCtrl.setErrors(fromErrors);
      toCtrl.setErrors(toErrors);

      return { [errorKey]: true };
    }

    fromCtrl.setErrors(
      Object.keys(fromErrors).length ? fromErrors : null
    );

    toCtrl.setErrors(
      Object.keys(toErrors).length ? toErrors : null
    );

    return null;
  };
}
