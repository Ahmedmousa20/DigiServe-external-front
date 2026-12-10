import { convertDate, toTimeDate } from '@core/utils/general-helper';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-date-time-date',
  standalone: true,
  imports: [
    CommonModule,
    DatePickerModule,
    TableModule,
    InputText,
    ReactiveFormsModule,
    TranslateModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './date-time-date.component.html',
  styleUrl: './date-time-date.component.scss',
})
export class DateTimeDateComponent implements OnInit {
  @Input() form!: FormGroup;

  /** عدد الأيام المسموح بها قبل الفعالية (من SystemSettings.value) */
  @Input() allowedDays: number = 0;
  minStartDate!: Date;
  minEndDate!: Date;
maxEndDate?: Date; // بدل Date | null
  // نفعّله بعد أول تعديل من المستخدم علشان ما يمسحش قيمة الـ patch الأول
  enforceStartMin = false;

  ngOnInit(): void {

    this.recalculateLimits();
    this.initHijriSync();
  }

  // ======================== public helpers ========================

  applyValidators(enabled: boolean): void {
    const grp = this.form;
    if (!grp) return;

    const startDate = grp.get('issueDateGregorian')!;
    const endDate = grp.get('dueDateGregorian')!;
    const startTime = grp.get('issueAppointment')!;
    const endTime = grp.get('dueAppointment')!;

    if (enabled) {
      startDate.setValidators([Validators.required]);
      endDate.setValidators([Validators.required]);
      startTime.setValidators([Validators.required]);
      endTime.setValidators([Validators.required]);

      grp.setValidators([
        this.dateRangeValidator('issueDateGregorian', 'dueDateGregorian'),
      ]);
      grp.enable({ emitEvent: false });
    } else {
      [startDate, endDate, startTime, endTime].forEach((c) =>
        c.clearValidators()
      );
      grp.clearValidators();
      grp.disable({ emitEvent: false });
    }

    [startDate, endDate, startTime, endTime].forEach((c) =>
      c.updateValueAndValidity({ emitEvent: false })
    );
    grp.updateValueAndValidity({ emitEvent: false });
  }

  /**
   * يُستخدم من الـ parent (DataPlaceStepComponent) لعمل patch من الـ source مرة واحدة.
   */
  patchFromSource(src: any): void {

    if (!src || !this.form) return;
    this.form.get('isDatePached')?.setValue(true, { emitEvent: false });
    const parseDate = (s?: string | null) => (s ? new Date(s) : null);

    const gStart = parseDate(src.issueDateGregorian ?? src.issueDateGregorianUtc ?? src.issueDate);
    const gEnd = parseDate(src.dueDateGregorian ?? src.dueDateGregorianUtc ?? src.dueDate);
    this.form.patchValue(
      {
        issueDateGregorian: gStart,
        dueDateGregorian: gEnd,
        issueAppointment: toTimeDate(src.issueAppointment),
        dueAppointment: toTimeDate(src.dueAppointment),
        issueDateHijri: gStart ? convertDate(gStart, 'g', 'h') ?? '' : '',
        dueDateHijri: gEnd ? convertDate(gEnd, 'g', 'h') ?? '' : '',
      },
      { emitEvent: false }
    );

    // نحسب الحدود بعد ما الفورم اتعبّت
    this.recalculateLimits();
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  // ======================== private helpers ========================

private recalculateLimits(): void {
  if (!this.form) return;

  const today = this.resetDate(new Date());
  const minBySystem = this.addDays(today, this.allowedDays || 0);

  const strictMinStart = minBySystem > today ? minBySystem : today;

  // start min
  this.minStartDate = strictMinStart;

  const startCtrl = this.form.get('issueDateGregorian');
  const currentStart = startCtrl?.value instanceof Date ? startCtrl.value : null;

  // end min: لو start موجود يبقى end >= start, وإلا end >= strictMinStart
  this.minEndDate = this.resetDate(currentStart ?? strictMinStart);

  // maxEndDate: خليها undefined بدل null
  this.maxEndDate = undefined;
}


  private initHijriSync(): void {
    const g = this.form;
    if (!g) return;

    g.get('issueDateGregorian')?.valueChanges.subscribe((value: any | null) => {
      // أول تعديل من المستخدم → طبّق minStartDate
      if (!this.enforceStartMin) {
        this.enforceStartMin = true;
      }

      g.get('issueDateHijri')?.setValue(convertDate(value, 'g', 'h'), {
        emitEvent: false,
      });

      this.recalculateLimits();

      const endCtrl = g.get('dueDateGregorian');
      const endVal = endCtrl?.value as Date | null;

      if (value && endVal && this.resetDate(endVal) < this.resetDate(value)) {
        endCtrl?.setValue(this.resetDate(value), { emitEvent: false });
      }
    });

    g.get('dueDateGregorian')?.valueChanges.subscribe((value: any | null) => {
      g.get('dueDateHijri')?.setValue(convertDate(value, 'g', 'h'), {
        emitEvent: false,
      });
    });

  }

  private dateRangeValidator(startKey: string, endKey: string) {
    return (ctrl: AbstractControl) => {
      const group = ctrl as FormGroup;
      const start = group.get(startKey)?.value as Date | null;
      const end = group.get(endKey)?.value as Date | null;
      if (!start || !end) return null;

      const s = this.resetDate(start).getTime();
      const e = this.resetDate(end).getTime();

      return e >= s ? null : { dateRange: true };
    };
  }

  private resetDate(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  private addDays(date: Date, days: number): Date {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }
}
