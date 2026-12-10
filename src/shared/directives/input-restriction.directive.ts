import { Directive, HostListener, Input } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appInputRestriction]',
  standalone: true,
})
// Generic InputRestrictionDirective
export class InputRestrictionDirective {
  @Input('appInputRestriction') pattern: 'number' | 'decimal' | 'alpha' | 'alphanumeric' | RegExp =
    'number';

  private regexMap: { [key: string]: RegExp } = {
    number: /^[0-9]*$/,
    decimal: /^[0-9]*\.?[0-9]*$/,
    alpha: /^[a-zA-Z]*$/,
    alphanumeric: /^[a-zA-Z0-9]*$/,
  };

  private specialKeys: string[] = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];

  constructor(private control: NgControl) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (this.specialKeys.includes(event.key)) {
      return;
    }

    const current = this.control?.control?.value || '';
    const next = current + event.key;

    const regex =
      this.pattern instanceof RegExp
        ? this.pattern
        : this.regexMap[this.pattern] || this.regexMap['number'];

    if (!regex.test(next)) {
      event.preventDefault();
    }
  }
}

// <!-- Numbers only -->
// <input type="text" formControlName="age" [appInputRestriction]="'number'">

// <!-- Custom Regex (e.g., allow A-F and 0-9 only) -->
// customRegex = /^[A-Fa-f0-9]*$/;
// <input type="text" formControlName="hex" [appInputRestriction]="customRegex">
