import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { providePrimeNG } from 'primeng/config';
import { DatePickerModule } from 'primeng/datepicker';
import { DatePickerClearSyncDirective } from './datepicker-clear-sync.directive';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, DatePickerModule, DatePickerClearSyncDirective],
  template: `
    <form [formGroup]="form">
      <p-datepicker formControlName="issueDateGregorian" [minDate]="minDate"></p-datepicker>
    </form>
  `,
})
class HostComponent {
  minDate = new Date(2026, 10, 20);
  form = new FormGroup({
    issueDateGregorian: new FormControl<Date | null>(
      new Date(2026, 10, 29, 12),
      Validators.required
    ),
  });
}

describe('DatePickerClearSyncDirective', () => {
  async function setup() {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideNoopAnimations(), providePrimeNG()],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const control = fixture.componentInstance.form.controls.issueDateGregorian;
    return { fixture, input, control };
  }

  function setText(input: HTMLInputElement, text: string, withKeydown: boolean) {
    if (withKeydown) input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  it('clears the date when the text is emptied without a keydown (cut, scripted input)', async () => {
    const { input, control } = await setup();

    setText(input, '', false);

    expect(control.value).toBeNull();
    expect(control.touched).toBeTrue();
    expect(control.hasError('required')).toBeTrue();
  });

  it('stays empty after leaving the field, instead of the old date coming back', async () => {
    const { fixture, input, control } = await setup();

    setText(input, '', false);
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(input.value).toBe('');
    expect(control.value).toBeNull();
  });

  it('keeps the keyboard behaviour: emptied with keys, the date is cleared', async () => {
    const { input, control } = await setup();

    setText(input, '', true);

    expect(control.value).toBeNull();
  });

  it('leaves the value alone while the text is not empty', async () => {
    const { input, control } = await setup();
    const before = control.value;

    setText(input, '29/11/20', false);

    expect(control.value).toBe(before);
  });
});
