import { Directive, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appArabicOnly]',
})
export class ArabicOnlyDirective {
  private arabicRegex = /^[\u0600-\u06FF0-9\s]+$/; // Arabic letters and spaces

  constructor(private ngControl: NgControl) {}

  // Prevent non-Arabic characters while typing
  @HostListener('keypress', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    const char = event.key;
    if (!this.arabicRegex.test(char)) {
      event.preventDefault();
    }
  }

  // Clean pasted input
  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const originalValue = input.value;

    const filteredValue = originalValue
      .split('')
      .filter((char) => this.arabicRegex.test(char))
      .join('');

    if (originalValue !== filteredValue) {
      this.ngControl.control?.setValue(filteredValue);
    }
  }
}
