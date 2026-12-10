import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { requiredNoWhitespaceValidator } from '@shared/validators/custom-validators';

interface ListEntry<T extends FormGroup> {
  fields: T;
  check(): boolean;
  reset(): void;
}

const entries = new WeakMap<AbstractControl, ListEntry<FormGroup>>();

// The stepper remounts steps on submit. Keep entry fields with their list control without
// putting unsaved rows into the form values sent to the API or saved as drafts.
export function participantListEntry<T extends FormGroup>(
  list: AbstractControl,
  createFields: () => T,
  enabledBy?: string | ((list: AbstractControl) => boolean)
): ListEntry<T> {
  const existing = entries.get(list);
  if (existing) {
    if (list.touched && list.invalid) existing.fields.markAllAsTouched();
    return existing as ListEntry<T>;
  }

  const fields = createFields();
  let attempted = false;
  const hasEntryValues = () => Object.values(fields.value).some((value) => value != null && value !== '');
  list.addValidators(() => {
    const enabled =
      typeof enabledBy === 'function'
        ? enabledBy(list)
        : !enabledBy || list.parent?.get(enabledBy)?.value === true;
    return enabled && fields.invalid && (attempted || hasEntryValues())
      ? { incompleteListEntry: true }
      : null;
  });
  fields.valueChanges.subscribe(() => {
    if (attempted || hasEntryValues() || list.hasError('incompleteListEntry')) {
      list.updateValueAndValidity();
    }
  });
  if (list.touched && list.invalid) fields.markAllAsTouched();

  const entry: ListEntry<T> = {
    fields,
    check() {
      attempted = true;
      fields.markAllAsTouched();
      list.updateValueAndValidity();
      return fields.valid;
    },
    reset() {
      attempted = false;
      fields.reset();
      list.updateValueAndValidity();
    },
  };
  entries.set(list, entry);
  return entry;
}

export function sponsorEntryFields() {
  return new FormGroup({
    sponsorName: new FormControl('', { nonNullable: true, validators: requiredNoWhitespaceValidator() }),
    sponsorshipCategory: new FormControl('', { nonNullable: true, validators: requiredNoWhitespaceValidator() }),
  });
}

export function sideEventEntryFields(requireAttachment: boolean) {
  return new FormGroup({
    eventName: new FormControl('', { nonNullable: true, validators: requiredNoWhitespaceValidator() }),
    eventDescription: new FormControl('', { nonNullable: true, validators: requiredNoWhitespaceValidator() }),
    docId: new FormControl<string | null>(null, requireAttachment ? requiredNoWhitespaceValidator() : null),
    docName: new FormControl('', { nonNullable: true }),
  });
}
