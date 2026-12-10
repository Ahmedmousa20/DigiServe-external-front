import { FormControl, FormGroup, Validators } from '@angular/forms';
import {
  MODIFICATION_ATTACHMENT_CONTROLS,
  modificationSectionControls,
  toggleModificationSection,
} from './modification-section';

describe('modification sections', () => {
  const place = ['numberRegions', 'fkLocationId'];

  function step1Form() {
    return new FormGroup({
      isDateChanged: new FormControl(false),
      isPlaceChanged: new FormControl(false),
      issueDateGregorian: new FormControl('2026-12-14', Validators.required),
      numberRegions: new FormControl(3, Validators.required),
      fkLocationId: new FormControl(7, Validators.required),
    });
  }

  it('unticking the place section restores its values and stops blocking the step', () => {
    const form = step1Form();

    toggleModificationSection(form, 'place', place, true);
    form.get('numberRegions')!.setValue(null);
    expect(form.valid).toBeFalse();

    toggleModificationSection(form, 'place', place, false);

    expect(form.valid).toBeTrue();
    expect(form.get('numberRegions')!.disabled).toBeTrue();
    // still sent to the API: the wizards read the step with getRawValue()
    expect(form.getRawValue().numberRegions).toBe(3);
  });

  it('ticking the section again makes its controls editable and validated', () => {
    const form = step1Form();
    toggleModificationSection(form, 'place', place, true);
    toggleModificationSection(form, 'place', place, false);

    toggleModificationSection(form, 'place', place, true);
    form.get('numberRegions')!.setValue(null);

    expect(form.get('numberRegions')!.enabled).toBeTrue();
    expect(form.valid).toBeFalse();
  });

  it('keeps edits in a section that was ticked from the start (no values to go back to)', () => {
    const form = step1Form();
    form.get('numberRegions')!.setValue(9);

    toggleModificationSection(form, 'place', place, false);

    expect(form.getRawValue().numberRegions).toBe(9);
    expect(form.valid).toBeTrue();
  });

  it('remembers the values with the form, so a re-created step component can still restore them', () => {
    const form = step1Form();
    toggleModificationSection(form, 'place', place, true);
    form.get('fkLocationId')!.setValue(99);

    // a new step instance only has the form: the saved values must survive
    toggleModificationSection(form, 'place', [...place], false);

    expect(form.getRawValue().fkLocationId).toBe(7);
  });

  it('leaves the checkboxes, the files flag and the attachments out of a section', () => {
    const model = {
      buildForm: () => ({
        isPlaceChanged: [false],
        filesResetOnce: [false],
        numberRegions: [3],
        municipalLicenseDocId: [null],
      }),
    };

    expect(modificationSectionControls(model, MODIFICATION_ATTACHMENT_CONTROLS)).toEqual([
      'numberRegions',
    ]);
  });
});
