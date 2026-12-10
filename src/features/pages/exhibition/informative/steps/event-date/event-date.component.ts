import { SYSTEM_SETTING_ENUM, SYSTEM_SETTING_ENUM_CONFIGURATION_TO_MEETING_UMBERELLA_AND_EXHIBITION } from '@core/enums/system-setting-enum';
import { convertDate } from '@core/utils/general-helper';
import { Component, DestroyRef, OnInit, input, inject, effect } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import {
  minDaysFromTodayValidator,
  dateWithinDaysFromAnotherValidator,
  timeAfterSibling,
} from '@shared/validators/custom-validators';
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { SummaryInformativeModificationStore } from '@core/state/summary-informative-modification.store';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { fromBeforeToValidator } from '@shared/validators/fromBeforeToValidator';

const TIME_TO_AFTER_FROM = timeAfterSibling('timeFrom');

@Component({
  selector: 'app-event-date',
  imports: [
    DatePickerModule,
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    InputText,
  ],
  templateUrl: './event-date.component.html',
  styleUrl: './event-date.component.scss',
})
export class EventDateComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  forms!: FormGroup[]; // Add this required property
  stepper!: StepperApi;
  model: Informative = new Informative();
  systemSettingData: SystemSettings[] = [];
  seTtingOfNumberOfDates = {
    beforeYouPick: 1,
    maxEndDateCanChoose: 1,
  };
     SYSTEM_SETTING_ENUM_CONFIGURATION_TO_MEETING_UMBERELLA_AND_EXHIBITION = SYSTEM_SETTING_ENUM_CONFIGURATION_TO_MEETING_UMBERELLA_AND_EXHIBITION

  minStartDate!: Date;
  minEndDate!: Date;
  maxEndDate!: Date;
  parentForm = input<FormGroup | null>(null);
  isDateChanged = input<boolean>(false);
  isCreate = true;
  private formInitialized = false; // Add a flag to track initialization
  //#endregion

  //#region dependencies
  private fb = inject(FormBuilder);
  activatedRoute = inject(ActivatedRoute);
  summaryInformativeModificationStore = inject(SummaryInformativeModificationStore);
  dialog = inject(MatDialog);
  private destroyRef = inject(DestroyRef);
  //#endregion

  ngOnInit() {
    this.loadSystemSettings();
    this.forms = [this.form];
    this.setupTimeRangeValidation();
    setTimeout(() => {
      this.setupComponent();
    });
  }
  loadSystemSettings() {
    this.systemSettingData = this.activatedRoute.snapshot.data['list'].informativeSettings;
    this.seTtingOfNumberOfDates = {
      beforeYouPick: this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_BEFORE_EVENT_START),
      maxEndDateCanChoose: this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_EVENT_WILL_CONTINUE),
    };
    this.minusOneDayFromDaysWillContinue();
  }
  private getSettingValue(settingId: SYSTEM_SETTING_ENUM): any | null {
    return this.systemSettingData?.find((s) => s.key === settingId)?.value ?? null;
  }
        //#region minus one day from (days avilable to choose  becouse logic exlude days which start with it
   minusOneDayFromDaysWillContinue(){
     this.seTtingOfNumberOfDates.maxEndDateCanChoose = this.seTtingOfNumberOfDates.maxEndDateCanChoose -1;
   }
   //#endregion

  private setupComponent(): void {
    if (!this.form) {
      console.warn('Form not yet initialized, waiting for parent binding...');
      return;
    }

    if (this.formInitialized) return;

    this.setStartMinDate();
    this.watchStartDateChange();
    this.convertToHijri();
    this.syncDateConstraints();
    this.applyEndDateConstraintsOnLoad();

    this.formInitialized = true;
  }

  private normalizeDate(date: Date): Date {
    if (!date) return new Date();
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
  }

  //#region informative modification logic
  constructor() {
    effect(() => {
      const parent = this.parentForm();
      if (parent) {
        this.loadSystemSettings();

        const nested = parent.get('informativeDateModel');
        if (nested instanceof FormGroup) {
          this.form = nested;
          this.forms = [this.form]; // Update forms array
          console.log('Event Date Component bound to parent nested group', this.form);

          // Reset the flag when form changes
          this.formInitialized = false;
          this.toggleDateValidators(this.isDateChanged());

          // Set up everything after a brief delay
          setTimeout(() => {
            this.setupWatchers();
            this.setupComponent();
          });

          this.form.get('issueDateGregorian')?.valueChanges.subscribe((value) => {
            this.summaryInformativeModificationStore.issueDate.set(
              this.form.get('issueDateGregorian')?.value
            );
          });

          this.form.get('dueDateGregorian')?.valueChanges.subscribe((value) => {
            this.summaryInformativeModificationStore.dueDate.set(
              this.form.get('dueDateGregorian')?.value
            );
          });
        }
      }
    });
  }

  private setupWatchers() {
    if (!this.form) return;

    // Avoid duplicating subscriptions by checking a flag
    if ((this.form as any)._watchersInitialized) return;
    (this.form as any)._watchersInitialized = true;

    // Trigger initial setup
    // setTimeout(() => {
    this.setStartMinDate();
    this.watchStartDateChange();
    this.convertToHijri();
    this.syncDateConstraints();
    this.applyEndDateConstraintsOnLoad();
    // }, 100);
  }

  private toggleDateValidators(shouldValidate: boolean) {
    if (!this.form) return;

    const issue = this.form.get('issueDateGregorian');
    const due = this.form.get('dueDateGregorian');

    if (shouldValidate) {
      this.form.enable({ emitEvent: false });

      // Clear existing validators first
      issue?.clearValidators();
      due?.clearValidators();
      this.form.clearValidators();

      // Set new validators
      issue?.setValidators([minDaysFromTodayValidator(7)]);
      this.form.setValidators([
        dateWithinDaysFromAnotherValidator('issueDateGregorian', 'dueDateGregorian', 7),
      ]);

      // Update validity
      issue?.updateValueAndValidity({ emitEvent: false });
      due?.updateValueAndValidity({ emitEvent: false });
      this.form.updateValueAndValidity({ emitEvent: false });
    } else {
      issue?.clearValidators();
      due?.clearValidators();
      this.form.clearValidators();
      this.form.setErrors(null);
      this.form.disable({ emitEvent: false });
    }

    this.parentForm()?.updateValueAndValidity({ emitEvent: false });
  }
  //#endregion

  //#region date handling methods
  setStartMinDate() {
    const today = new Date();
    this.minStartDate = this.normalizeDate(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + this.seTtingOfNumberOfDates.beforeYouPick
      )
    );

    // Ensure datepicker reflects this
    const issueControl = this.form?.get('issueDateGregorian');
    if (issueControl) {
      issueControl.updateValueAndValidity();
    }
  }

  watchStartDateChange() {
    if (!this.form) return;

    // Clean up previous subscription
    const issueControl = this.form.get('issueDateGregorian');
    if (!issueControl) return;

    // Subscribe to changes
    issueControl.valueChanges.subscribe((value) => {
      if (value) {
        this.syncDateConstraints();
        this.form.updateValueAndValidity({ emitEvent: false });
      }
    });
  }

  applyEndDateConstraintsOnLoad() {
    if (!this.form) return;

    const startDate = this.form.get('issueDateGregorian')?.value;
    if (!startDate) return;

    const normalizedStart = this.normalizeDate(new Date(startDate));
    this.minEndDate = normalizedStart;
    this.maxEndDate = new Date(
      normalizedStart.getFullYear(),
      normalizedStart.getMonth(),
      normalizedStart.getDate() + this.seTtingOfNumberOfDates.maxEndDateCanChoose
    );

    // const endDate = this.form.get('dueDateGregorian')?.value;
    // if (endDate) {
    //   const normalizedEnd = this.normalizeDate(new Date(endDate));
    //   if (normalizedEnd < this.minEndDate || normalizedEnd > this.maxEndDate) {
    //     this.form.get('dueDateGregorian')?.setValue(null, { emitEvent: false });
    //   }
    // }
    const endDate = this.form.get('dueDateGregorian')?.value;
    if (endDate) {
      const normalizedEnd = this.normalizeDate(new Date(endDate));
      if (
        normalizedEnd < this.normalizeDate(new Date(this.minEndDate)) ||
        normalizedEnd > this.normalizeDate(new Date(this.maxEndDate))
      ) {
        this.form.get('dueDateGregorian')?.setValue(null, { emitEvent: false });
      }
    }
  }

  convertToHijri() {
    if (!this.form) return;

    const issueControl = this.form.get('issueDateGregorian');
    const dueControl = this.form.get('dueDateGregorian');

    if (issueControl) {
      issueControl.valueChanges.subscribe((value) => {
        if (value) {
          const hijriDate = convertDate(value, 'g', 'h');
          this.form.get('issueDateHijri')?.setValue(hijriDate, { emitEvent: false });
        }
      });
    }

    if (dueControl) {
      dueControl.valueChanges.subscribe((value) => {
        if (value) {
          const hijriDate = convertDate(value, 'g', 'h');
          this.form.get('dueDateHijri')?.setValue(hijriDate, { emitEvent: false });
        }
      });
    }
  }
  //#endregion

  //#region handling form
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  //#endregion

  private syncDateConstraints() {
    const today = new Date();
    this.minStartDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + this.seTtingOfNumberOfDates.beforeYouPick
    );

    const rawIssue = this.form.get('issueDateGregorian')?.value;
    const issue = rawIssue ? this.normalizeDate(new Date(rawIssue)) : null;

    if (issue) {
      this.minEndDate = new Date(issue.getFullYear(), issue.getMonth(), issue.getDate());
      this.maxEndDate = new Date(
        issue.getFullYear(),
        issue.getMonth(),
        issue.getDate() + this.seTtingOfNumberOfDates.maxEndDateCanChoose
      );
    } else {
      this.minEndDate = new Date(this.minStartDate);
      this.maxEndDate = new Date(
        this.minStartDate.getFullYear(),
        this.minStartDate.getMonth(),
        this.minStartDate.getDate() + this.seTtingOfNumberOfDates.maxEndDateCanChoose
      );
    }

    // const rawDue = this.form.get('dueDateGregorian')?.value;
    // const due = rawDue ? this.normalizeDate(new Date(rawDue)) : null;

    // if (due && (due < this.minEndDate || due > this.maxEndDate)) {
    //   this.form.get('dueDateGregorian')?.setValue(null, { emitEvent: false });
    // }
    const rawDue = this.form.get('dueDateGregorian')?.value;
    const due = rawDue ? this.normalizeDate(new Date(rawDue)) : null;

    if (rawDue && (rawDue < this.minEndDate || rawDue > this.maxEndDate)) {
      this.form.get('dueDateGregorian')?.setValue(null, { emitEvent: false });
    }
  }

  async beforeNext(): Promise<boolean> {
    const issueDateControl = this.form.get('issueDateGregorian')?.value;
    const today = new Date();
    const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const issueDate = issueDateControl ? new Date(issueDateControl) : null;
    if (!issueDate || issueDate < normalizedToday) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: 'INFORMATIVE.ISSUE_DATE_MUST_BE_TODAY_OR_LATER',
        },
      });
      return false;
    }
    // check : must respect minStartDate setting
  if (issueDate < this.minStartDate) {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.START_DATE_BEFORE_ALLOWED_RANGE',
      },
    });
    return false;
  }
  // Re-checked here in case the form was validated before the step wired its listeners.
  const timeTo = this.form.get('timeTo');
  timeTo?.updateValueAndValidity();
  if (timeTo?.invalid) {
    timeTo.markAsTouched();
    return false;
  }
    return true;
  }

  // "To" time must be after "From" time: shown under the To field instead of a popup on submit.
  private setupTimeRangeValidation() {
    const from = this.form.get('timeFrom');
    const to = this.form.get('timeTo');
    if (!from || !to) return;
    // Same function reference every time, so re-opening the step doesn't stack validators.
    if (!to.hasValidator(TIME_TO_AFTER_FROM)) to.addValidators(TIME_TO_AFTER_FROM);
    to.updateValueAndValidity({ emitEvent: false });
    from.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => to.updateValueAndValidity());
  }
}
