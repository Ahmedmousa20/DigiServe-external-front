import { Directive, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appEnglishOnly]',
})
export class EnglishOnlyDirective {
  private englishLettersRegex = /^[a-zA-Z0-9\s]+$/; // A-Z, a-z, and spaces

  constructor(private ngControl: NgControl) {}

  // Prevent non-English typing
  @HostListener('keypress', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    const char = event.key;
    if (!this.englishLettersRegex.test(char)) {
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
      .filter((char) => this.englishLettersRegex.test(char))
      .join('');

    if (originalValue !== filteredValue) {
      this.ngControl.control?.setValue(filteredValue);
    }
  }
}
