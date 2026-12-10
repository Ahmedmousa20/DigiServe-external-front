import {
  SYSTEM_SETTING_ENUM,
  SYSTEM_SETTING_ENUM_CONFIGURATION_TO_EXHIBITION_UMBERELLA,
  SYSTEM_SETTING_ENUM_CONFIGURATION_TO_MEETING_UMBERELLA_AND_EXHIBITION,
} from '@core/enums/system-setting-enum';
import { convertDate, formatDateToISO, setRequiredForControls } from '@core/utils/general-helper';
import { Component, DestroyRef, OnInit, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormGroup,
  FormControl,
  FormArray,
  ReactiveFormsModule,
  FormBuilder,
  FormsModule,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { MatDialog } from '@angular/material/dialog';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CommonModule } from '@angular/common';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { TableModule } from 'primeng/table';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { Subject } from 'rxjs';
import { timeAfterSibling } from '@shared/validators/custom-validators';
import { isReversedConsumptivePeriod } from '../../consumptive-period-order.validator';

const TIME_TO_AFTER_FROM = timeAfterSibling('timeFrom');

@Component({
  selector: 'app-consumptive-date',
  standalone: true,
  imports: [
    DatePickerModule,
    TranslateModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    InputText,
    FormsModule,
    CommonModule,
    TableModule,
  ],
  templateUrl: './consumptive-date.component.html',
  styleUrl: './consumptive-date.component.scss',
})
export class ConsumptiveDateComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  forms!: FormGroup[]; // Add this required property
  stepper!: StepperApi;
  model: Informative = new Informative();
  systemSettingData: SystemSettings[] = [];
  // Disabled dates array
  disabledConsumptiveDates: Date[] = [];
  seTtingOfNumberOfDates = {
    beforeYouPick: 7,
    maxEndDateCanChoose: 7,
  };
  SYSTEM_SETTING_ENUM_CONFIGURATION_TO_MEETING_UMBERELLA_AND_EXHIBITION =
    SYSTEM_SETTING_ENUM_CONFIGURATION_TO_MEETING_UMBERELLA_AND_EXHIBITION;

  beforeYouPickInUi = 0;
  // raw DAYS_EVENT_WILL_CONTINUE setting (max event length in days, start/end inclusive);
  // seTtingOfNumberOfDates.maxEndDateCanChoose is this minus one, used only for date arithmetic
  eventDurationInUi = 0;
  minStartDate!: Date;
  minEndDate!: Date;
  maxEndDate!: Date;
  parentForm = input<FormGroup | null>(null);
  isDateChanged = input<boolean>(false);
  isCreate = true;
  consumptiveDates: any[] = [];

  private formInitialized = false; // Add a flag to track initialization
  //#endregion
  //#region fees of service from database 
  fees : any = 0
  //#endregion

  //#region dependencies
  private fb = inject(FormBuilder);
  activatedRoute = inject(ActivatedRoute);
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  private destroy$ = new Subject<void>();
  private destroyRef = inject(DestroyRef);

  //#endregion

  ngOnInit() {
    this.loadSystemSettings();
    this.loadPaymentFees()
    this.forms = [this.form];
    this.setupTimeRangeValidation();
    setTimeout(() => {
      this.setupComponent();
    });
    this.listenToIsEventHeldOnSeparateDaysChange();
    this.loadConsumptiveDates();
    this.loadDisabledConsumptiveDates();
    this.isHeldOnSeparateDaysChange();
    this.disabledConsumptiveDates = this.calculatedDisabledConsumptiveDates ?? [];
    this.form.get('totalPaymentValue')?.setValue(String(this.totalPayment));
  }
  loadConsumptiveDates() {
    if (this.form.get('consumptiveDates')?.value) {
      this.consumptiveDates = this.form.get('consumptiveDates')?.value;
    }
  }
  loadDisabledConsumptiveDates() {
    if (this.form.get('disabledConsumptiveDates')?.value) {
      this.disabledConsumptiveDates = this.form.get('disabledConsumptiveDates')?.value;
    }
  }
  loadSystemSettings() {
    this.systemSettingData = this.activatedRoute.snapshot.data['list'].consumptiveSettings;
    this.seTtingOfNumberOfDates = {
      beforeYouPick: this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_BEFORE_EVENT_START),
      maxEndDateCanChoose: this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_EVENT_WILL_CONTINUE),
    };
    // this just for ui not for logic becouse client need this
    this.beforeYouPickInUi = this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_BEFORE_EVENT_START);
    this.eventDurationInUi =
      Number(this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_EVENT_WILL_CONTINUE)) || 0;
    this.minusOneDayFromDaysWillContinue();
  }
  private getSettingValue(settingId: SYSTEM_SETTING_ENUM): any | null {
    return this.systemSettingData?.find((s) => s.key === settingId)?.value ?? null;
  }
  //#region minus one day from (days avilable to choose  becouse logic exlude days which start with it
  minusOneDayFromDaysWillContinue() {
    this.seTtingOfNumberOfDates.maxEndDateCanChoose =
      this.seTtingOfNumberOfDates.maxEndDateCanChoose - 1;
  }
  //#endregion
  // "To" time must be after "From" time: shown under the To field instead of a popup on submit.
  private setupTimeRangeValidation() {
    const from = this.form?.get('timeFrom');
    const to = this.form?.get('timeTo');
    if (!from || !to) return;
    // Same function reference every time, so re-opening the step doesn't stack validators.
    if (!to.hasValidator(TIME_TO_AFTER_FROM)) to.addValidators(TIME_TO_AFTER_FROM);
    to.updateValueAndValidity({ emitEvent: false });
    from.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => to.updateValueAndValidity());
  }

  listenToIsEventHeldOnSeparateDaysChange() {
    this.form.get('isEventHeldOnSeparateDays')?.valueChanges.subscribe((value) => {
      setTimeout(() => {
        if (value) {
          this.setupOfArrayDates();
        } else {
          this.setupNormalDateWithoutArray();
        }
      });

      if (value) {
        this.syncDateConstraintsDynamic(
          'issueDateGregorianForConsumptiveDates',
          'dueDateGregorianForConsumptiveDates'
        );
      } else {
        this.syncDateConstraintsDynamic('issueDateGregorian', 'dueDateGregorian');
      }
    });
  }
  private setupComponent(): void {
    if (!this.form) return;
    if (this.formInitialized) return;
    if (this.form.get('isEventHeldOnSeparateDays')?.value == true) {
      this.setupOfArrayDates();
    } else {
      this.setupNormalDateWithoutArray();
    }
  }
  setupOfArrayDates() {
    this.setStartMinDateDynamic('issueDateGregorianForConsumptiveDates');
    this.watchStartDateChangeDynamic(
      'issueDateGregorianForConsumptiveDates',
      'dueDateGregorianForConsumptiveDates'
    );
    this.convertToHijriDynamic([
      {
        gregorian: 'issueDateGregorianForConsumptiveDates',
        hijri: 'issueDateHijriForConsumptiveDates',
      },
      {
        gregorian: 'dueDateGregorianForConsumptiveDates',
        hijri: 'dueDateHijriForConsumptiveDates',
      },
    ]);
    this.syncDateConstraintsDynamic(
      'issueDateGregorianForConsumptiveDates',
      'dueDateGregorianForConsumptiveDates'
    );
  }
  setupNormalDateWithoutArray() {
    this.setStartMinDateDynamic('issueDateGregorian');
    this.watchStartDateChangeDynamic('issueDateGregorian', 'dueDateGregorian');
    this.convertToHijriDynamic([
      {
        gregorian: 'issueDateGregorian',
        hijri: 'issueDateHijri',
      },
      {
        gregorian: 'dueDateGregorian',
        hijri: 'dueDateHijri',
      },
    ]);
    this.syncDateConstraintsDynamic('issueDateGregorian', 'dueDateGregorian');
    this.applyEndDateConstraintsOnLoad();
  }

  private normalizeDate(date: Date): Date {
    if (!date) return new Date();
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
  }

  //#region date handling methods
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
  //#endregion

  //#region handling form
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  //#region handling consumptive dates
  addConsumptiveDate() {
    if (!this.form) return;
    const isSeparateDays = this.form.get('isEventHeldOnSeparateDays')?.value;
    if (isSeparateDays) {
      const issueGregorian = this.form.get('issueDateGregorianForConsumptiveDates')?.value;
      const dueGregorian = this.form.get('dueDateGregorianForConsumptiveDates')?.value;
      const issueHijri = this.form.get('issueDateHijriForConsumptiveDates')?.value;
      const dueHijri = this.form.get('dueDateHijriForConsumptiveDates')?.value;

      if (!issueGregorian || !dueGregorian) return;
      const start = new Date(issueGregorian);
      const end = new Date(dueGregorian);
      if (isReversedConsumptivePeriod(start, end)) {
        this.openAlertModal('COMMON.START_BEFORE_END');
        return;
      }
      if (this.totalConsumptiveDatesBeforeAdd === null) return;

      const newDateRange = {
        issueDateGregorian: formatDateToISO(issueGregorian as unknown as Date),
        dueDateGregorian: formatDateToISO(dueGregorian as unknown as Date),
        issueDateHijri: issueHijri,
        dueDateHijri: dueHijri,
      };
      if (this.isDateRangeOverlapping(start, end)) {
        this.openAlertModal('CONSUPMTION.SELECT_NON_OVERLAPPING_DAYS');
        return;
      }
      this.consumptiveDates.push(newDateRange);
      if (this.form.get('consumptiveDates')) {
        this.form.patchValue({ consumptiveDates: this.consumptiveDates });
      }

      // Push all dates in range to disabledConsumptiveDates

      this.form.patchValue({ totalDays: Number(this.totalDaysOfConsumptiveDatesSelected) });
      this.form.patchValue({
        totalPaymentValue: String(this.totalPayment),
      });

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        this.disabledConsumptiveDates.push(new Date(d)); // clone the date
      }
      if (this.form.get('disabledConsumptiveDates')) {
        this.form.patchValue({ disabledConsumptiveDates: this.disabledConsumptiveDates });
      }
      this.form.get('issueDateGregorianForConsumptiveDates')?.setValue(null);
      this.form.get('dueDateGregorianForConsumptiveDates')?.setValue(null);
      this.form.get('issueDateHijriForConsumptiveDates')?.setValue(null);
      this.form.get('dueDateHijriForConsumptiveDates')?.setValue(null);
    }
  }
  // prevent overlap dates on other which selected (cant select same date which in range )
  private isDateRangeOverlapping(newStart: Date, newEnd: Date): boolean {
    if (!this.consumptiveDates || !this.consumptiveDates.length) {
      return false;
    }

    return this.consumptiveDates.some((item) => {
      const existingStart = new Date(item.issueDateGregorian);
      const existingEnd = new Date(item.dueDateGregorian);

      // Check overlap
      return newStart <= existingEnd && newEnd >= existingStart;
    });
  }

  deleteConsumptiveDate(index: number) {
    this.consumptiveDates.splice(index, 1);
    if (this.form.get('consumptiveDates')) {
      this.form.patchValue({ consumptiveDates: this.consumptiveDates });
    }
    this.form.patchValue({ totalDays: Number(this.totalDaysOfConsumptiveDatesSelected) });
    this.disabledConsumptiveDates = [];
    this.consumptiveDates.forEach((item) => {
      const start = new Date(item.issueDateGregorian);
      const end = new Date(item.dueDateGregorian);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        this.disabledConsumptiveDates.push(new Date(d));
      }
    });
    this.form.patchValue({ totalPaymentValue: String(this.totalPayment) });
  }

  // calcuclate maximum days to prvent exeed 28 day
  get totalConsumptiveDatesBeforeAdd(): number | null {
    const issue = this.form.get('issueDateGregorianForConsumptiveDates')?.value;
    const due = this.form.get('dueDateGregorianForConsumptiveDates')?.value;
    if (!issue || !due) return null;

    const start = new Date(issue);
    const end = new Date(due);
    const diffTime = end.getTime() - start.getTime();
    const newDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const totalAfterAdd = this.totalDaysOfConsumptiveDatesSelected + newDays;

    if (totalAfterAdd > this.eventDurationInUi) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: this.translate.instant('CONSUPMTION.MAX_DAYS_EXCEEDED'),
        },
      });
      return null;
    }

    return totalAfterAdd;
  }
  // TOTAL DAYS OF ALL CONSUMPTIVE DATES WHICH SELECTED
  get totalDaysOfConsumptiveDatesSelected(): number {
    return this.consumptiveDates.reduce((acc, item) => {
      const start = new Date(item.issueDateGregorian);
      const end = new Date(item.dueDateGregorian);
      if (isReversedConsumptivePeriod(start, end)) return acc;
      const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return acc + diff;
    }, 0);
  }

  get calculatedDisabledConsumptiveDates(): Date[] {
    if (!this.consumptiveDates || !this.consumptiveDates.length) {
      return [];
    }
    this.disabledConsumptiveDates = [];
    this.consumptiveDates.forEach((item) => {
      const start = new Date(item.issueDateGregorian);
      const end = new Date(item.dueDateGregorian);

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        this.disabledConsumptiveDates.push(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
      }
    });

    return this.disabledConsumptiveDates;
  }

  // CALCULATE PAYMENT VALUE ACCORDING TO NUMBER OF DAYS
  get totalPayment(): number {
    const days = this.totalDaysOfConsumptiveDatesSelected;
    const pricePerWeek = Number(this.fees);
    if (!days || days <= 0) return 0;
    const weeks = Math.ceil(days / 7);
    return weeks * pricePerWeek;
  }

  // calcoulate total payment of non array of date
  get totalSelectedDaysOneRange(): number {
    if (this.form.get('isEventHeldOnSeparateDays')?.value) return 0;
    const start = this.form.get('issueDateGregorian')?.value;
    const end = this.form.get('dueDateGregorian')?.value;
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diff = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return diff;
  }
  get totalPaymentOneRange(): number {
    const days = this.totalSelectedDaysOneRange;
    const pricePerWeek = Number(this.fees);
    if (!days || days <= 0) return 0;
    const weeks = Math.ceil(days / 7);
    return weeks * pricePerWeek;
  }
  // progress bar of consumptive dates
  get consumptiveDaysPercentage(): number {
    const maxDays = this.eventDurationInUi;
    if (!maxDays) return 0;
    return Math.min((this.totalDaysOfConsumptiveDatesSelected / maxDays) * 100, 100);
  }
  //#endregion
  //#region handling radio isHeldOnSeparateDays change
  isHeldOnSeparateDaysChange() {
    const isHeldOnSeparateDays = this.form.get('isEventHeldOnSeparateDays')?.value;
    if (isHeldOnSeparateDays) {
      setRequiredForControls(
        [
          this.form.get('issueDateGregorian'),
          this.form.get('dueDateGregorian'),
          this.form.get('issueDateHijri'),
          this.form.get('dueDateHijri'),
        ],
        false
      );
      this.form.patchValue({ totalPaymentValue: 0 });
    } else {
      this.convertToHijriDynamic([
        {
          gregorian: 'issueDateGregorian',
          hijri: 'issueDateHijri',
        },
        {
          gregorian: 'dueDateGregorian',
          hijri: 'dueDateHijri',
        },
      ]);
      setRequiredForControls(
        [
          this.form.get('issueDateGregorian'),
          this.form.get('dueDateGregorian'),
          this.form.get('issueDateHijri'),
          this.form.get('dueDateHijri'),
        ],
        true
      );
      this.resetDataIsHeldOnSeparateDays();
    }
  }
  // reset all data when switch to false (non array of dates)
  resetDataIsHeldOnSeparateDays() {
    this.consumptiveDates = [];
    this.disabledConsumptiveDates = [];
    this.form.patchValue({ consumptiveDates: [] });
    this.form.patchValue({ disabledConsumptiveDates: [] });
    this.form.patchValue({ totalPaymentValue: 0 });
  }
  //#endregion

  // check if date is old
  checkIfDateIsOld(): boolean {
    const issueDateControl = this.form.get('issueDateGregorian')?.value;
    const today = new Date();
    const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const issueDate = issueDateControl ? new Date(issueDateControl) : null;
    if (!this.form.get('isEventHeldOnSeparateDays')?.value) {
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
    }
    return true;
  }
  // check of dates in case copy its date is old must delete
  private validateConsumptiveDatesBeforeNext(): boolean {
    if (!this.form.get('isEventHeldOnSeparateDays')?.value) {
      console.log('separate days false');
      return true;
    }

    if (!this.consumptiveDates?.length) {
      console.log('array empty');
      return true;
    }
    const hasReversedRange = this.consumptiveDates.some((period) =>
      isReversedConsumptivePeriod(period?.issueDateGregorian, period?.dueDateGregorian)
    );
    if (hasReversedRange) {
      this.openAlertModal('COMMON.START_BEFORE_END');
      return false;
    }

    const today = new Date();
    const minAllowedDate = this.normalizeDate(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + this.seTtingOfNumberOfDates.beforeYouPick
      )
    );

    const hasInvalidDate = this.consumptiveDates?.some((item) => {
      const issueDate = item?.issueDateGregorian
        ? this.normalizeDate(new Date(item.issueDateGregorian))
        : null;

      return !issueDate || issueDate < minAllowedDate;
    });

    if (
      hasInvalidDate &&
      this.form.get('isEventHeldOnSeparateDays')?.value == true &&
      this.consumptiveDates?.length > 0
    ) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: 'CONSUPMTION.MUST_DELETE_OLD_DATES',
        },
      });

      return false;
    }

    return true;
  }
  //#region handle get fees from api
  loadPaymentFees() {
    this.fees = this.activatedRoute.snapshot.data['list']?.paymentFees ?? null;
    this.fees = this.fees?.new;
  }
  //#endregion
  async beforeNext(): Promise<boolean> {
    if (this.form.get('isEventHeldOnSeparateDays')?.value == false) {
    this.form.patchValue({ totalDays: Number(this.totalSelectedDaysOneRange) });
      this.form.get('totalPaymentValue')?.setValue(String(this.totalPaymentOneRange));
    }
    const isConsumptiveDatesValid = this.validateConsumptiveDatesBeforeNext();
    if (!isConsumptiveDatesValid) {
      return false;
    }
    const isDateNotOld = this.checkIfDateIsOld();
    if (!isDateNotOld) {
      return false;
    }
    // check : must respect minStartDate setting
    const issueDateControl = this.form.get('issueDateGregorian')?.value;
    const today = new Date();
    const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const issueDate = issueDateControl ? new Date(issueDateControl) : null;
    debugger;
    if (
      this.form.get('isEventHeldOnSeparateDays')?.value == false &&
      issueDate! < this.minStartDate
    ) {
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

  //#region HELPER CONVERTING HIGRI
  convertToHijriDynamic(datePairs: { gregorian: string; hijri: string }[]) {
    debugger;
    if (!this.form) return;
    datePairs.forEach((pair) => {
      const control = this.form.get(pair.gregorian);

      if (control) {
        control.valueChanges.subscribe((value) => {
          if (value) {
            const hijriDate = convertDate(value, 'g', 'h');
            this.form.get(pair.hijri)?.setValue(hijriDate, { emitEvent: false });
          }
        });
      }
    });
  }

  setStartMinDateDynamic(controlName: string) {
    const today = new Date();
    this.minStartDate = this.normalizeDate(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + this.seTtingOfNumberOfDates.beforeYouPick
      )
    );

    // Ensure datepicker reflects this
    const control = this.form?.get(controlName);
    if (control) {
      control.updateValueAndValidity();
    }
  }
  private syncDateConstraintsDynamic(issueControlName: string, dueControlName: string) {
    const today = new Date();
    this.minStartDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + this.seTtingOfNumberOfDates.beforeYouPick
    );

    const rawIssue = this.form.get(issueControlName)?.value;
    const issue = rawIssue ? this.normalizeDate(new Date(rawIssue)) : null;
    const maxDays = this.seTtingOfNumberOfDates.maxEndDateCanChoose;
    if (issue) {
      this.minEndDate = new Date(issue.getFullYear(), issue.getMonth(), issue.getDate());
      this.maxEndDate = new Date(issue.getFullYear(), issue.getMonth(), issue.getDate() + maxDays);
    } else {
      this.minEndDate = new Date(this.minStartDate);
      this.maxEndDate = new Date(
        this.minStartDate.getFullYear(),
        this.minStartDate.getMonth(),
        this.minStartDate.getDate() + maxDays
      );
    }
    const rawDue = this.form.get(dueControlName)?.value;
    const due = rawDue ? this.normalizeDate(new Date(rawDue)) : null;

    const separatePeriod = dueControlName === 'dueDateGregorianForConsumptiveDates';
    if (
      separatePeriod
        ? due && due > this.normalizeDate(this.maxEndDate)
        : rawDue && (rawDue < this.minEndDate || rawDue > this.maxEndDate)
    ) {
      this.form.get(dueControlName)?.setValue(null, { emitEvent: false });
    }
  }
  watchStartDateChangeDynamic(issueControlName: string, dueControlName: string) {
    if (!this.form) return;

    // Clean up previous subscription
    const issueControl = this.form.get(issueControlName);
    if (!issueControl) return;

    // Subscribe to changes
    issueControl.valueChanges.subscribe((value) => {
      if (value) {
        this.syncDateConstraintsDynamic(issueControlName, dueControlName);
        this.form.updateValueAndValidity({ emitEvent: false });
      }
    });
  }
  openAlertModal(messageKey: string): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: messageKey,
      },
    });
  }
  //#endregion

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
