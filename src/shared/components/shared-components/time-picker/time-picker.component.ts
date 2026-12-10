import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  Input,
  ViewChild,
  forwardRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OverlayModule, ConnectedPosition } from '@angular/cdk/overlay';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';

@Component({
  selector: 'app-time-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, OverlayModule],
  templateUrl: './time-picker.component.html',
  styleUrl: './time-picker.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TimePickerComponent),
      multi: true,
    },
  ],
})
export class TimePickerComponent implements ControlValueAccessor {
  @Input() minTime: string | Date | null = null;

  langService = inject(LanguageService);
  cdr = inject(ChangeDetectorRef);

  isOpen = false;

  hours: string[] = Array.from({ length: 12 }, (_, i) =>
    i === 11 ? '12' : (i + 1).toString().padStart(2, '0')
  );
  minutes: string[] = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  itemHeight = 40;

  positions: ConnectedPosition[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetY: 4
    },
    {
      originX: 'start',
      originY: 'top',
      overlayX: 'start',
      overlayY: 'bottom',
      offsetY: -4
    }
  ];

  private _selectedHour: string | null = null;
  private _selectedMinute: string | null = null;
  private _selectedPeriod: 'AM' | 'PM' | null = null;

  get selectedHour() {
    return this._selectedHour ?? '';
  }
  set selectedHour(val: string) {
    this._selectedHour = val ?? '';
  }

  get selectedMinute() {
    return this._selectedMinute ?? '';
  }
  set selectedMinute(val: string) {
    this._selectedMinute = val;
  }

  get selectedPeriod() {
    return this._selectedPeriod ?? '';
  }
  set selectedPeriod(val: string) {
    if (val === 'م' || val === 'PM') {
      this._selectedPeriod = 'PM';
    } else if (val === 'ص' || val === 'AM') {
      this._selectedPeriod = 'AM';
    }
  }

  @ViewChild('hoursCol') hoursCol!: ElementRef;
  @ViewChild('minutesCol') minutesCol!: ElementRef;
  @ViewChild('periodsCol') periodsCol!: ElementRef;

  ngOnChanges(): void {
    if (this.minTime) {
      this.validateCurrentValue();
    }
  }

  private validateCurrentValue(): void {
    if (!this._selectedHour || !this._selectedMinute || !this._selectedPeriod) {
      return;
    }

    if (this.isBeforeMinTime(this._selectedHour, this._selectedMinute, this._selectedPeriod)) {
      // ❌ القيمة الحالية غير صالحة
      this.resetValue();
    }
  }
  private resetValue(): void {
    this._selectedHour = null;
    this._selectedMinute = null;
    this._selectedPeriod = null;

    this.onChange(null);
    this.cdr.detectChanges();
  }

  get periods(): string[] {
    return this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
      ? ['ص', 'م']
      : ['AM', 'PM'];
  }

  get value(): string | null {
    if (!this._selectedHour || !this._selectedMinute || !this._selectedPeriod) {
      return null;
    }

    return `${this._selectedHour}:${this._selectedMinute} ${this.displayPeriod}`;
  }
  constructor(private elementRef: ElementRef) { }

  onChange = (_: any) => { };
  onTouched = () => { };

  get displayPeriod(): string {
    if (!this._selectedPeriod) return '';

    const isArabic = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;

    if (isArabic) {
      return this._selectedPeriod === 'PM' ? 'م' : 'ص';
    }

    return this._selectedPeriod;
  }

  writeValue(value: any): void {
    if (!value) {
      this._selectedHour = null;
      this._selectedMinute = null;
      this._selectedPeriod = null;
      this.cdr.detectChanges();
      return;
    }

    if (value instanceof Date) {
      let hours = value.getHours();
      const isPM = hours >= 12;

      hours = hours % 12 || 12;

      this._selectedHour = hours.toString().padStart(2, '0');
      this._selectedMinute = value.getMinutes().toString().padStart(2, '0');
      this._selectedPeriod = isPM ? 'PM' : 'AM';

      this.cdr.detectChanges();
      return;
    }

    if (typeof value === 'string') {
      const match = value.match(/(\d{1,2}):(\d{2})\s*(ص|م|AM|PM)/i);
      if (!match) return;

      const [, h, m, p] = match;

      this._selectedHour = h.padStart(2, '0');
      this._selectedMinute = m;
      this._selectedPeriod = p === 'م' || p.toUpperCase() === 'PM' ? 'PM' : 'AM';

      this.cdr.detectChanges();
    }
  }

  private initIfNeeded(type: 'hour' | 'minute' | 'period') {
    if (!this._selectedHour) {
      this._selectedHour = '12';
    }

    if (!this._selectedMinute) {
      this._selectedMinute = '00';
    }

    if (!this._selectedPeriod) {
      this._selectedPeriod = 'AM';
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  updateValue() {
    if (!this.canSelect()) {
      return;
    }
    this.onChange(this.value);
    this.onTouched();
  }

  // togglePicker() {
  //   this.isOpen = !this.isOpen;
  //   if (this.isOpen) {
  //     setTimeout(() => this.scrollToCurrent(), 0);
  //   }
  // }
  togglePicker() {
    this.isOpen = !this.isOpen;

    if (this.isOpen) {
      if (!this._selectedHour) this._selectedHour = '12';
      if (!this._selectedMinute) this._selectedMinute = '00';
      if (!this._selectedPeriod) this._selectedPeriod = 'AM';

      setTimeout(() => this.scrollToCurrent(), 0);
    }
  }

  scrollToCurrent() {
    this.scrollTo(this.hoursCol, this.hours.indexOf(this.selectedHour));
    this.scrollTo(this.minutesCol, this.minutes.indexOf(this.selectedMinute));
    this.scrollTo(this.periodsCol, this.periods.indexOf(this.selectedPeriod));
  }

  scrollTo(el: ElementRef, index: number) {
    if (el?.nativeElement) {
      el.nativeElement.scrollTop = index * this.itemHeight;
    }
  }

  onScroll(event: Event, type: 'hour' | 'minute' | 'period') {
    const target = event.target as HTMLElement;
    const index = Math.round(target.scrollTop / this.itemHeight);

    if (type === 'hour' && this.hours[index]) {
      this.selectedHour = this.hours[index];
    }
    if (type === 'minute' && this.minutes[index]) {
      this.selectedMinute = this.minutes[index];
    }
    if (type === 'period' && this.periods[index]) {
      this.selectedPeriod = this.periods[index];
    }

    this.updateValue();
  }

  selectHour(h: string) {
    this.initIfNeeded('hour');

    this.selectedHour = h;
    this.scrollTo(this.hoursCol, this.hours.indexOf(h));
    this.updateValue();
  }

  selectMinute(m: string) {
    this.initIfNeeded('minute');

    this.selectedMinute = m;
    this.scrollTo(this.minutesCol, this.minutes.indexOf(m));
    this.updateValue();
  }

  selectPeriod(p: string) {
    this.initIfNeeded('period');

    // this.selectedPeriod = p;
    this._selectedPeriod = p === 'م' || p === 'PM' ? 'PM' : 'AM';

    this.scrollTo(this.periodsCol, this.periods.indexOf(p));
    this.updateValue();
  }



  //
  private timeToMinutes(hour: string, minute: string, period: 'AM' | 'PM'): number {
    let h = parseInt(hour, 10);

    if (period === 'PM' && h !== 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;

    return h * 60 + parseInt(minute, 10);
  }

  private get minTimeInMinutes(): number | null {
    if (!this.minTime) return null;

    if (this.minTime instanceof Date) {
      return this.minTime.getHours() * 60 + this.minTime.getMinutes();
    }

    if (typeof this.minTime === 'string') {
      const match = this.minTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM|ص|م)/i);
      if (!match) return null;

      const [, h, m, p] = match;

      const period = p === 'م' || p.toUpperCase() === 'PM' ? 'PM' : 'AM';

      return this.timeToMinutes(h.padStart(2, '0'), m, period);
    }

    return null;
  }

  private isBeforeMinTime(hour: string, minute: string, period: 'AM' | 'PM'): boolean {
    if (!this.minTimeInMinutes) return false;

    const current = this.timeToMinutes(hour, minute, period);
    return current < this.minTimeInMinutes;
  }

  private canSelect(): boolean {
    if (!this._selectedHour || !this._selectedMinute || !this._selectedPeriod) {
      return true;
    }

    return !this.isBeforeMinTime(this._selectedHour, this._selectedMinute, this._selectedPeriod);
  }

  isHourDisabled(hour: string): boolean {
    if (!this.minTimeInMinutes) return false;
    if (!this._selectedMinute || !this._selectedPeriod) return false;

    return this.isBeforeMinTime(hour, this._selectedMinute, this._selectedPeriod);
  }
}
