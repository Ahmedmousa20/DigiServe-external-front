import { Directive, HostListener, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

/**
 * Keeps a PrimeNG date picker's value empty when its text is emptied.
 *
 * PrimeNG only reads the typed text after a keydown (an old IE workaround in DatePicker.onUserInput),
 * so text removed without one (cut from the context menu, drag, some input methods, scripted input)
 * leaves the field looking empty while the form still holds the old date: no required message, and
 * the old date is submitted. When the text is blank this clears the control too and marks it touched,
 * so "هذا الحقل مطلوب" shows and the step cannot move on.
 */
@Directive({
  selector: 'p-datepicker[formControlName], p-datepicker[formControl]',
  standalone: true,
})
export class DatePickerClearSyncDirective {
  private readonly ngControl = inject(NgControl, { self: true });

  // the inner <input>'s event bubbles here after PrimeNG's own (input) handler ran
  @HostListener('input', ['$event.target'])
  onInput(target: EventTarget | null): void {
    const control = this.ngControl.control;
    if (!control || !(target instanceof HTMLInputElement)) return;

    if (target.value.trim() === '' && control.value != null) {
      control.setValue(null);
      control.markAsTouched();
    }
  }
}
