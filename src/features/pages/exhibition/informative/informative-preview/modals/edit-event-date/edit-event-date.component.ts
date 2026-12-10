import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePicker } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { convertDate } from '@core/utils/general-helper';
import { TranslateModule } from '@ngx-translate/core';

type DialogData = {
  issueDateGregorian?: string | Date | null;
  issueDateHijri?: string | Date | null;
  dueDateGregorian?: string | Date | null;
  dueDateHijri?: string | Date | null;
  timeFrom?: any;
  timeTo?: any;
};

@Component({
  selector: 'app-edit-event-date',
  imports: [ReactiveFormsModule, DatePicker, TableModule, TranslateModule],
  templateUrl: './edit-event-date.component.html',
  styleUrl: './edit-event-date.component.scss',
})
export class EditEventDateComponent {
  private dialogRef = inject(MatDialogRef<EditEventDateComponent>);
  private data = inject(MAT_DIALOG_DATA) as DialogData;
  private fb = inject(FormBuilder);

  form = this.fb.group({
    issueDateGregorian: [this.toDate(this.data?.issueDateGregorian), [Validators.required]],
    issueDateHijri: [this.toDate(this.data?.issueDateHijri), [Validators.required]],
    dueDateGregorian: [this.toDate(this.data?.dueDateGregorian), [Validators.required]],
    dueDateHijri: [this.toDate(this.data?.dueDateHijri), [Validators.required]],
    timeFrom: [this.data?.timeFrom ?? null, [Validators.required]],
    timeTo: [this.data?.timeTo ?? null, [Validators.required]],
  });

  constructor() {
    this.listenToGregorianChanges();
  }

  private listenToGregorianChanges(): void {
    this.form.controls.issueDateGregorian.valueChanges.subscribe((val) => {
      if (!val) {
        this.form.controls.issueDateHijri.setValue(null, { emitEvent: false });
        return;
      }
      const hijri = new Date(convertDate(val, 'g', 'h'));
      this.form.controls.issueDateHijri.setValue(hijri, { emitEvent: false });
    });

    this.form.controls.dueDateGregorian.valueChanges.subscribe((val) => {
      if (!val) {
        this.form.controls.dueDateHijri.setValue(null, { emitEvent: false });
        return;
      }
      const hijri = new Date(convertDate(val, 'g', 'h'));
      this.form.controls.dueDateHijri.setValue(hijri, { emitEvent: false });
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.value);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  private toDate(value: any): Date | null {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
}
