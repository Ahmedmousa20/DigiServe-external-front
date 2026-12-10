import { Component, inject, OnInit } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  FormControl,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { DatePicker } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { ValidationMessagesComponent } from '../../../../../../../shared/validation-message/validation-message.component';
import { InformativeDateModel } from '@shared/models/features/exhibition/informative-modification/informative-date-model';
import { convertDate, dateAfterValidator } from '@core/utils/general-helper';
import { InformativeModificationService } from '@core/services/features/exhibition/informative-modification.service';
import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';

@Component({
  selector: 'app-edit-date-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DatePicker,
    FormsModule,
    TableModule,
    TranslateModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './edit-date-modal.component.html',
  styleUrl: './edit-date-modal.component.scss',
})
export class EditDateModalComponent implements OnInit {
  // Injected dependencies
  private readonly data = inject(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly modificationService = inject(InformativeModificationService);
  private readonly dialogRef = inject(MatDialogRef<EditDateModalComponent>);

  // Component state
  model!: InformativeDateModel;
  modificationModel!: InformativeModification;
  form!: FormGroup;

  // Date constraints configuration
  private readonly dateSettings = {
    daysBeforePickable: 7,
    maxDaysAfterStart: 7,
  };

  minStartDate!: Date;
  minEndDate!: Date;
  maxEndDate!: Date;

  modificationId!: number;

  // Lifecycle hook
  ngOnInit(): void {
    this.initializeComponent();
  }

  // ---------------------------
  // Initialization
  // ---------------------------

  private initializeComponent(): void {
    // Guard: Ensure data exists
    if (!this.data?.model) {
      console.error('❌ No model provided to EditDateModal');
      this.createEmptyForm();
      return;
    }

    this.model = this.data.model;
    this.modificationModel = this.data.modificationModel;
    this.modificationId = this.data.modificationId;
    this.convertStringDatesToDateObjects();
    this.setMinStartDate();
    this.buildForm();
    this.setupFormWatchers();
  }

  // ---------------------------
  // Form Building
  // ---------------------------

  private buildForm(): void {
    this.form = this.fb.group(
      {
        // Gregorian dates (editable)
        issueDateGregorian: [
          this.model?.issueDateGregorian ? new Date(this.model.issueDateGregorian) : null,
          [Validators.required],
        ],
        dueDateGregorian: [
          this.model?.dueDateGregorian ? new Date(this.model.dueDateGregorian) : null,
          [Validators.required],
        ],

        // Hijri dates (disabled, auto-converted)
        issueDateHijri: [
          {
            value: this.model.issueDateGregorian
              ? convertDate(this.model.issueDateGregorian, 'g', 'h')
              : '',
          },
        ],
        dueDateHijri: [
          {
            value: this.model.dueDateGregorian
              ? convertDate(new Date(this.model.dueDateGregorian), 'g', 'h')
              : '',
          },
        ],

        // Time fields
        timeFrom: [this.convertTimeStringToDate(this.model?.timeFrom), [Validators.required]],
        timeTo: [this.convertTimeStringToDate(this.model?.timeTo), [Validators.required]],
      },
      {
        validators: [dateAfterValidator('issueDateGregorian', 'dueDateGregorian')],
      }
    );

    // Perform initial Hijri conversion
    this.performInitialHijriConversion();
  }

  private createEmptyForm(): void {
    this.form = this.fb.group({
      issueDateGregorian: [null, [Validators.required]],
      dueDateGregorian: [null, [Validators.required]],
      issueDateHijri: [{ value: '', disabled: true }],
      dueDateHijri: [{ value: '', disabled: true }],
      timeFrom: [null, [Validators.required]],
      timeTo: [null, [Validators.required]],
    });
  }

  // (Validation logic lives in `dateAfterValidator` from `general-helper`)

  // ---------------------------
  // Date Handling
  // ---------------------------

  private convertStringDatesToDateObjects(): void {
    if (this.model.issueDateGregorian && typeof this.model.issueDateGregorian === 'string') {
      this.model.issueDateGregorian = new Date(this.model.issueDateGregorian);
    }

    if (this.model.dueDateGregorian && typeof this.model.dueDateGregorian === 'string') {
      this.model.dueDateGregorian = new Date(this.model.dueDateGregorian);
    }
  }

  private setMinStartDate(): void {
    const today = new Date();
    this.minStartDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + this.dateSettings.daysBeforePickable + 1
    );
  }

  // ---------------------------
  // Form Watchers
  // ---------------------------

  private setupFormWatchers(): void {
    if (!this.form) return;

    // Prevent duplicate subscriptions
    if ((this.form as any)._watchersInitialized) return;
    (this.form as any)._watchersInitialized = true;

    this.watchIssueDateChanges();
    this.watchDueDateChanges();
    this.watchIssueDateForEndDateValidation();
  }

  private watchIssueDateChanges(): void {
    this.form
      .get('issueDateGregorian')
      ?.valueChanges.subscribe((issueDateGregorian: Date | null) => {
        if (!issueDateGregorian) return;

        // Update end date constraints
        this.minEndDate = new Date(issueDateGregorian);
        this.maxEndDate = new Date(
          issueDateGregorian.getFullYear(),
          issueDateGregorian.getMonth(),
          issueDateGregorian.getDate() + this.dateSettings.maxDaysAfterStart - 1
        );

        // Validate and reset due date if needed
        const dueDateGregorian = this.form.get('dueDateGregorian')?.value;
        if (
          dueDateGregorian &&
          (dueDateGregorian < this.minEndDate || dueDateGregorian > this.maxEndDate)
        ) {
          this.form.get('dueDateGregorian')?.setValue(null);
        }

        // Convert to Hijri
        this.form
          .get('issueDateHijri')
          ?.setValue(convertDate(issueDateGregorian, 'g', 'h'), { emitEvent: false });
      });
  }

  private watchDueDateChanges(): void {
    this.form.get('dueDateGregorian')?.valueChanges.subscribe((dueDateGregorian: Date | null) => {
      if (!dueDateGregorian) return;

      // Convert to Hijri
      this.form
        .get('dueDateHijri')
        ?.setValue(convertDate(dueDateGregorian, 'g', 'h'), { emitEvent: false });
    });
  }

  private watchIssueDateForEndDateValidation(): void {
    this.form.get('issueDateGregorian')?.valueChanges.subscribe((startDate: Date) => {
      if (!startDate) return;

      this.minEndDate = new Date(startDate);
      this.maxEndDate = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate() + this.dateSettings.maxDaysAfterStart - 1
      );

      const dueDateGregorian = this.form.get('dueDateGregorian')?.value;
      if (
        (dueDateGregorian && dueDateGregorian < this.minEndDate) ||
        dueDateGregorian > this.maxEndDate
      ) {
        this.form.get('dueDateGregorian')?.setValue(null);
      }
    });
  }

  // ---------------------------
  // Hijri Conversion
  // ---------------------------

  private performInitialHijriConversion(): void {
    if (!this.model) return;

    this.form.patchValue(
      {
        issueDateHijri: this.model.issueDateGregorian
          ? convertDate(new Date(this.model.issueDateGregorian), 'g', 'h')
          : '',
        dueDateHijri: this.model.dueDateGregorian
          ? convertDate(new Date(this.model.dueDateGregorian), 'g', 'h')
          : '',
      },
      { emitEvent: false }
    );
  }

  // ---------------------------
  // Time Conversion Utilities
  // ---------------------------

  private convertTimeStringToDate(time: string | Date | null | undefined): Date | null {
    if (!time) return null;
    if (time instanceof Date) return time;

    const parts = time.split(':').map((x) => Number(x));
    const date = new Date();
    const [hours = 0, minutes = 0, seconds = 0] = parts;

    date.setHours(hours);
    date.setMinutes(minutes);
    date.setSeconds(seconds);

    return date;
  }

  private convertDateToTimeString(date: Date | null): string | null {
    if (!date || !(date instanceof Date)) return null;

    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    return `${hours}:${minutes}:${seconds}`;
  }

  // ---------------------------
  // Save Logic
  // ---------------------------

  save(): void {
    if (!this.form.valid) {
      console.warn('⚠️ Form is invalid');
      this.form.markAllAsTouched();
      return;
    }

    const updatedModel = this.prepareModelForSave();

    // Update the modification model with the new date model
    Object.assign(this.modificationModel, {
      informativeDateModel: Object.assign(new InformativeDateModel(), updatedModel),
    });

    // Wrap in the required structure
    const payload = {
      informativeModificationModel: this.modificationModel,
    };

    console.log('📤 Sending payload:', payload);

    this.modificationService.update(payload as any).subscribe({
      next: (response) => {
        console.log('✅ Update successful:', response);
        this.dialogRef.close(this.modificationModel);
      },
      error: (error) => {
        console.error('❌ Update failed:', error);
        // Optionally add error notification here
      },
    });
  }

  private prepareModelForSave(): InformativeDateModel {
    const formValue = this.form.value;

    // Clone the existing model to preserve methods
    const updated = Object.assign(Object.create(Object.getPrototypeOf(this.model)), this.model);

    // Update only the data properties
    updated.issueDateGregorian = formValue.issueDateGregorian;
    updated.dueDateGregorian = formValue.dueDateGregorian;
    // updated.issueDateHijri = this.form.get('issueDateHijri')?.value || '';
    // updated.dueDateHijri = this.form.get('dueDateHijri')?.value || '';
    updated.timeFrom = this.convertDateToTimeString(formValue.timeFrom);
    updated.timeTo = this.convertDateToTimeString(formValue.timeTo);

    return updated;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  // ---------------------------
  // Template Helpers
  // ---------------------------

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  formatDate(value: Date | null): string | null {
    if (!value || !(value instanceof Date)) return null;
    return value.toISOString().split('T')[0];
  }
}
