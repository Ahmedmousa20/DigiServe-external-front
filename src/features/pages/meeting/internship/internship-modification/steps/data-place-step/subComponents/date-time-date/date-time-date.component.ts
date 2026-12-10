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
import { TimePickerComponent } from '@shared/components/shared-components/time-picker/time-picker.component';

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
    TimePickerComponent
  ],
  templateUrl: './date-time-date.component.html',
  styleUrl: './date-time-date.component.scss',
})
export class DateTimeDateComponent implements OnInit {
  private cd = inject(ChangeDetectorRef);
  @Input() form!: FormGroup;
  @Input() allowedDays: number = 0;

  minStartDate!: Date;
  minEndDate!: Date;
  maxEndDate?: Date;
  enforceStartMin = false;
  isPatching = false;  // Made public so parent can check state

  /** Reset the patching state to allow re-patching */
  resetPatchState(): void {
    this.isPatching = false;
    this.form?.get('isDatePached')?.setValue(false, { emitEvent: false });
  }

  ngOnInit(): void {
    this.recalculateLimits();
    this.initHijriSync();
    // Don't apply validators by default - parent component controls this based on checkbox state
    this.applyValidators(false);
  }

  applyValidators(enabled: boolean): void {
    if (!this.form) return;

    const startDate = this.form.get('issueDateGregorian')!;
    const endDate = this.form.get('dueDateGregorian')!;
    const startTime = this.form.get('issueAppointment')!;
    const endTime = this.form.get('dueAppointment')!;

    if (enabled) {
      startDate.setValidators([Validators.required]);
      endDate.setValidators([Validators.required]);
      startTime.setValidators([Validators.required]);
      endTime.setValidators([Validators.required]);

      this.form.setValidators([
        this.dateRangeValidator('issueDateGregorian', 'dueDateGregorian'),
      ]);
    } else {
      [startDate, endDate, startTime, endTime].forEach(c =>
        c.clearValidators()
      );
      this.form.clearValidators();
    }

    [startDate, endDate, startTime, endTime].forEach(c =>
      c.updateValueAndValidity({ emitEvent: false })
    );
    this.form.updateValueAndValidity({ emitEvent: false });
  }

  patchFromSource(src: any): void {
    if (!this.form || !src || this.isPatching) return;

    this.isPatching = true;
    console.log('[DateTimeDate] patchFromSource called with:', {
      issueDateGregorian: src.issueDateGregorian || src.IssueDateGregorian,
      dueDateGregorian: src.dueDateGregorian || src.DueDateGregorian
    });

    const parseDate = (v?: string | null) => v ? new Date(v) : null;

    const parseTime = (timeStr?: string | null, dateStr?: string | null) => {
      if (timeStr) {
        // Handle time string like "13:06:08"
        const normalized = timeStr.length <= 5 ? `${timeStr}:00` : timeStr;
        return new Date(`1970-01-01T${normalized}`);
      }
      if (dateStr) {
        // Extract time from ISO date
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          return date;
        }
      }
      return null;
    };

    // Try multiple field name variations
    const startDateStr =
      src.issueDateGregorian ??
      src.IssueDateGregorian ??
      src.issueDateGregorianUtc ??
      src.IssueDateGregorianUtc ??
      src.issueDate ??
      src.IssueDate;

    const endDateStr =
      src.dueDateGregorian ??
      src.DueDateGregorian ??
      src.dueDateGregorianUtc ??
      src.DueDateGregorianUtc ??
      src.dueDate ??
      src.DueDate;

    const gStart = parseDate(startDateStr);
    const gEnd = parseDate(endDateStr);

    const startTimeStr = src.issueAppointment ?? src.IssueAppointment;
    const endTimeStr = src.dueAppointment ?? src.DueAppointment;

    const startTime = parseTime(startTimeStr, startDateStr);
    const endTime = parseTime(endTimeStr, endDateStr);

    console.log('[DateTimeDate] Parsed values:', { gStart, gEnd, startTime, endTime });

    // Temporarily clear limits to allow patching of any date (even past dates)
    // This prevents PrimeNG from rejecting the value visually if it conflicts with default minDate
    this.minStartDate = undefined as any;
    this.minEndDate = undefined as any;
    this.cd.detectChanges();

    // First patch non-date fields without emitting events
    this.form.patchValue(
      {
        issueDateHijri: gStart ? convertDate(gStart, 'g', 'h') : '',
        dueDateHijri: gEnd ? convertDate(gEnd, 'g', 'h') : '',
        isDatePached: true,
      },
      { emitEvent: false }
    );

    // For date/time fields, set values individually with emitEvent: true
    // This is necessary for PrimeNG datepicker to update its display
    const startDateCtrl = this.form.get('issueDateGregorian');
    const endDateCtrl = this.form.get('dueDateGregorian');
    const startTimeCtrl = this.form.get('issueAppointment');
    const endTimeCtrl = this.form.get('dueAppointment');

    // Set values with emitEvent true to trigger PrimeNG datepicker update
    if (gStart) {
      startDateCtrl?.setValue(gStart, { emitEvent: true });
    }
    if (gEnd) {
      endDateCtrl?.setValue(gEnd, { emitEvent: true });
    }
    if (startTime) {
      startTimeCtrl?.setValue(startTime, { emitEvent: true });
    }
    if (endTime) {
      endTimeCtrl?.setValue(endTime, { emitEvent: true });
    }

    // Mark controls as dirty and touched so Angular knows they've been updated
    [startDateCtrl, endDateCtrl, startTimeCtrl, endTimeCtrl].forEach(ctrl => {
      if (ctrl) {
        ctrl.markAsDirty();
        ctrl.markAsTouched();
      }
    });

    // Recalculate limits based on patched dates
    this.recalculateLimits();

    // Force multiple change detection cycles to ensure PrimeNG updates
    this.cd.markForCheck();
    this.cd.detectChanges();

    // Reset isPatching AFTER all synchronous operations are complete
    // and schedule additional change detection
    setTimeout(() => {
      this.isPatching = false;
      this.cd.markForCheck();
      this.cd.detectChanges();
      console.log('[DateTimeDate] Patch complete');
    }, 100);
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  private recalculateLimits(): void {
    if (!this.form) return;

    const today = this.resetDate(new Date());
    const minBySystem = this.addDays(today, this.allowedDays || 0);

    this.minStartDate = minBySystem > today ? minBySystem : today;

    const startCtrl = this.form.get('issueDateGregorian');
    const currentStart = startCtrl?.value instanceof Date ? startCtrl.value : null;

    // Allow existing dates that are before system min
    if (currentStart && currentStart < this.minStartDate) {
      this.minStartDate = this.resetDate(currentStart);
    }

    this.minEndDate = this.resetDate(currentStart ?? this.minStartDate);

    const endCtrl = this.form.get('dueDateGregorian');
    const currentEnd = endCtrl?.value instanceof Date ? endCtrl.value : null;
    if (currentEnd && currentEnd < this.minEndDate) {
      this.minEndDate = this.resetDate(currentEnd);
    }

    this.maxEndDate = undefined;
  }

  private initHijriSync(): void {
    const g = this.form;
    if (!g) return;

    g.get('issueDateGregorian')?.valueChanges.subscribe((value: any | null) => {
      if (this.isPatching) return; // Don't process during patching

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
      if (this.isPatching) return; // Don't process during patching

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
