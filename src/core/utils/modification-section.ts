import { AbstractControl, FormGroup } from '@angular/forms';

/**
 * Step 1 of a modification request keeps the date and the place sections in one flat form, but a
 * section is only shown while its checkbox ("طلب تعديل موعد" / "طلب تعديل موقع") is ticked. A hidden
 * section must not keep the user on step 1 with nothing on screen to fix, so unticking it:
 * - puts its controls back to the values they had when it was ticked (edits are discarded), and
 * - disables them, so they are not validated. Disabled controls are still submitted, because the
 *   wizards read the step with getRawValue().
 *
 * Call it from the checkbox (change) handler, before the step re-applies its required rules, and not
 * from valueChanges: the wizards patch the checkboxes from the API with emitEvent: false.
 * The step component is re-created on every visit, so the saved values are kept with the form.
 */
export function toggleModificationSection(
  form: FormGroup,
  section: ModificationSection,
  controlNames: readonly string[],
  open: boolean
): void {
  const controls = controlNames
    .map((name) => form.get(name))
    .filter((control): control is AbstractControl => !!control);
  const saved = savedValues(form);

  if (open) {
    controls.forEach((control) => control.enable({ emitEvent: false }));
    // arrays (halls, separate days) are copied so later edits to them are not saved too
    saved.set(
      section,
      controls.map((control) => (Array.isArray(control.value) ? [...control.value] : control.value))
    );
    return;
  }

  const values = saved.get(section);
  if (values) {
    controls.forEach((control, i) => control.setValue(values[i], { emitEvent: false }));
    saved.delete(section);
  }
  controls.forEach((control) => control.disable({ emitEvent: false }));
}

/**
 * The controls of a section: the keys of its model's buildForm(), without the checkboxes, the
 * files-reset flag and the controls the step shows outside the section (the attachments panel).
 */
export function modificationSectionControls(
  model: { buildForm(): object },
  shownOutsideSection: readonly string[] = []
): string[] {
  const notInSection = new Set([...NEVER_IN_SECTION, ...shownOutsideSection]);
  return Object.keys(model.buildForm()).filter((name) => !notInSection.has(name));
}

export type ModificationSection = 'date' | 'place';

/** Attachments shown in the step's own panel whenever the date or the place is modified. */
export const MODIFICATION_ATTACHMENT_CONTROLS: readonly string[] = [
  'bokkEventLocationDocId',
  'generalEventPlanDocId',
  'siteOwnerApprovalDocId',
  'municipalLicenseDocId',
  'eventLayoutDocId',
];

const NEVER_IN_SECTION = ['isDateChanged', 'isPlaceChanged', 'filesResetOnce'];

const valuesWhenOpened = new WeakMap<FormGroup, Map<ModificationSection, unknown[]>>();

function savedValues(form: FormGroup): Map<ModificationSection, unknown[]> {
  let saved = valuesWhenOpened.get(form);
  if (!saved) {
    saved = new Map();
    valuesWhenOpened.set(form, saved);
  }
  return saved;
}
