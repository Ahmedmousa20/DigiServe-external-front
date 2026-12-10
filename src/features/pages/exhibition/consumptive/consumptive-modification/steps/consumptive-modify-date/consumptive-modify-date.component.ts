import { attachEndDateOrderCheck } from '@shared/validators/custom-validators';
import { SYSTEM_SETTING_ENUM } from '@core/enums/system-setting-enum';
import { convertDate, formatDateToISO, setRequiredForControls } from '@core/utils/general-helper';
import { Component, OnInit, input, inject, effect, Input } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { EventDateRulesService } from '@shared/services/event-date-rules.service';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import {
  minDaysFromTodayValidator,
  dateWithinDaysFromAnotherValidator,
} from '@shared/validators/custom-validators';
import { CommonModule } from '@angular/common';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { TableModule } from 'primeng/table';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { TimeValidationServiceToDateComponent } from '@shared/services/time-validation-service-to-date-component.service';
import { DatePickerClearSyncDirective } from '@shared/directives/datepicker-clear-sync.directive';
import { isReversedConsumptivePeriod } from '../../../consumptive-period-order.validator';

@Component({
  selector: 'app-consumptive-modification-date',
  imports: [
    DatePickerModule, DatePickerClearSyncDirective,
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    InputText,
    CommonModule,
    TableModule,
  ],
  templateUrl: './consumptive-modify-date.component.html',
  styleUrl: './consumptive-modify-date.component.scss',
})
export class ConsumptiveModificationDateComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  forms!: FormGroup[];
  @Input({ required: true }) form!: FormGroup;
  //#region properties
  stepper!: StepperApi;
  model: Informative = new Informative();
  @Input() systemSettingData: SystemSettings[] = [];
  consumptiveModifiedInputs?: any;
  // Disabled dates array
  disabledConsumptiveDates: Date[] = [];
  seTtingOfNumberOfDates = {
    beforeYouPick: 7,
    maxEndDateCanChoose: 7,
  };
  beforeYouPickInUi = 0;
  // raw DAYS_EVENT_WILL_CONTINUE setting (max event length in days, start/end inclusive);
  // seTtingOfNumberOfDates.maxEndDateCanChoose is this minus one, used only for date arithmetic
  eventDurationInUi = 0;
  consumptiveModificationModel?: any;
  minStartDate!: Date;
  minEndDate!: Date;
  maxEndDate!: Date;
  parentForm = input<FormGroup | null>(null);
  isDateChanged = input<boolean>(false);
  isCreate = true;
  consumptiveDates: any[] = [];
  dateFee: any;
  placeFee: any;
  fees: any = 0;

  private formInitialized = false; // Add a flag to track initialization
  //#endregion

  //#region dependencies
  private fb = inject(FormBuilder);
  activatedRoute = inject(ActivatedRoute);
  private dialog = inject(MatDialog);
  private timeValidationService = inject(TimeValidationServiceToDateComponent);
  private eventDateRules = inject(EventDateRulesService);
  //#endregion

  ngOnInit() {
    this.loadSystemSettings();
    this.loadPaymentFees()
    this.forms = [this.form];
    setTimeout(() => {
      this.setupComponent();
    });
    this.listenToIsEventHeldOnSeparateDaysChange();
    this.loadConsumptiveDates();
    this.loadDisabledConsumptiveDates();
    this.isHeldOnSeparateDaysChange();
    this.loadConsumptiveModificationFromApi();
    this.loadInputsData();
    this.disabledConsumptiveDates = this.calculatedDisabledConsumptiveDates ?? [];
  }
  loadConsumptiveModificationFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.consumptive) {
      this.consumptiveModificationModel = list.consumptive;
    } else {
      this.consumptiveModificationModel = list?.updateConsumptiveModification ?? null;
    }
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
    if (!this.systemSettingData.length) {
      this.systemSettingData =
        this.activatedRoute.snapshot.data['list']?.consumptiveSettings ?? [];
    }
    this.seTtingOfNumberOfDates = {
      beforeYouPick: this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_BEFORE_EVENT_START),
      maxEndDateCanChoose: this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_EVENT_WILL_CONTINUE),
    };
    this.beforeYouPickInUi = this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_BEFORE_EVENT_START);
    this.eventDurationInUi =
      Number(this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_EVENT_WILL_CONTINUE)) || 0;
    this.minusOneDayFromDaysWillContinue();
  }
  //#region minus one day from (days avilable to choose  becouse logic exlude days which start with it
  minusOneDayFromDaysWillContinue() {
    this.seTtingOfNumberOfDates.maxEndDateCanChoose =
      this.seTtingOfNumberOfDates.maxEndDateCanChoose - 1;
  }
  //#endregion
  loadInputsData(): void {
    this.dateFee = this.form.value?.isDateChanged;
    this.placeFee = this.form.value?.isPlaceChanged;
    // this.consumptiveModifiedInputs = this.form.value.totalPaymentValue;
  }
  private getSettingValue(settingId: SYSTEM_SETTING_ENUM): any | null {
    return this.systemSettingData?.find((s) => s.key === settingId)?.value ?? null;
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
    if (!this.form) {
      console.warn('Form not yet initialized, waiting for parent binding...');
      return;
    }
    if (this.form.get('isEventHeldOnSeparateDays')?.value == true) {
      this.setupOfArrayDates();
    } else {
      this.setupNormalDateWithoutArray();
    }
  }
  // #region setup of array dates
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
  //#endregion

  //#region setup normal date without array
  setupNormalDateWithoutArray() {
    attachEndDateOrderCheck(this.form, 'issueDateGregorian', 'dueDateGregorian');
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
    // initial load: compute the picker bounds but keep the saved due date intact
    this.syncDateConstraintsDynamic('issueDateGregorian', 'dueDateGregorian', false);
    this.applyEndDateConstraintsOnLoad();
  }
  //#endregion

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

    // NOTE: intentionally no clearing here — this runs on initial load and the due
    // date comes from an already-saved request; wiping it because today's settings
    // compute a smaller window silently empties the field (SS: dueDate not binded).
    // Out-of-range clearing only happens when the user changes the start date
    // (see watchStartDateChangeDynamic -> syncDateConstraintsDynamic).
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

      this.form?.patchValue({ totalDays: Number(this.totalDaysOfConsumptiveDatesSelected) });
      this.patchTotalPayment();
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
    this.form?.patchValue({ totalDays: Number(this.totalDaysOfConsumptiveDatesSelected) });
    this.disabledConsumptiveDates = [];
    this.consumptiveDates.forEach((item) => {
      const start = new Date(item.issueDateGregorian);
      const end = new Date(item.dueDateGregorian);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        this.disabledConsumptiveDates.push(new Date(d));
      }
    });
    this.patchTotalPayment();
  }
  patchTotalPayment() {
    this.form.patchValue({
      totalPaymentValue: String(this.totalPayment),
    });
  }
  get totalConsumptiveDatesBeforeAdd(): number | null {
    const issue = this.form.get('issueDateGregorianForConsumptiveDates')?.value;
    const due = this.form.get('dueDateGregorianForConsumptiveDates')?.value;
    if (!issue || !due) return null;

    const start = new Date(issue);
    const end = new Date(due);
    const diffTime = end.getTime() - start.getTime();
    const newDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const totalAfterAdd = this.totalDaysOfConsumptiveDatesSelected + newDays;

    if (this.eventDurationInUi > 0 && totalAfterAdd > this.eventDurationInUi) {
      this.eventDateRules.alertMaxDurationExceeded(this.eventDurationInUi);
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

  get totalPayment(): number {
    const days = this.totalDaysOfConsumptiveDatesSelected;
    const pricePerWeek = Number(this.fees);

    if (!days || days <= 0) return 0;

    const weeks = Math.ceil(days / 7);

    return weeks * pricePerWeek;
  }

  //#endregion
  //#region handle get fees from api
  loadPaymentFees() {
    this.fees = this.activatedRoute.snapshot.data['list']?.paymentFees ?? null;
    this.fees = this.fees?.new;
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
  resetDataIsHeldOnSeparateDays() {
    this.consumptiveDates = [];
    this.disabledConsumptiveDates = [];
    this.form.patchValue({ consumptiveDates: [] });
    this.form.patchValue({ disabledConsumptiveDates: [] });
    this.form.patchValue({ totalPaymentValue: 0 });
  }
  //#endregion

  async beforeNext(): Promise<boolean> {
    const issueDateControl = this.form.get('issueDateGregorian')?.value;
    const issueDate = issueDateControl ? this.toDateOnly(issueDateControl) : null;
    const isSeparateDays = !!this.form.get('isEventHeldOnSeparateDays')?.value;
    if (
      isSeparateDays &&
      this.consumptiveDates.some(
        (period) => isReversedConsumptivePeriod(period?.issueDateGregorian, period?.dueDateGregorian)
      )
    ) {
      this.openAlertModal('COMMON.START_BEFORE_END');
      return false;
    }
    if (!isSeparateDays) {
      if (!issueDate || issueDate < this.toDateOnly(new Date())) {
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
    if (
      !this.eventDateRules.validate({
        start: isSeparateDays ? this.earliestConsumptiveStartDate : issueDate,
        end: isSeparateDays ? null : this.form.get('dueDateGregorian')?.value,
        daysBefore: this.beforeYouPickInUi,
        maxDurationDays: this.eventDurationInUi,
      })
    ) {
      return false;
    }
    if (
      this.form.get('isEventHeldOnSeparateDays')?.value &&
      this.totalDaysOfConsumptiveDatesSelected == 0
    ) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: 'يجب اضافه ايام الفعاليه',
        },
      });
      return false;
    }
    if (
      !this.timeValidationService.validateTimeRange(
        this.form.get('timeFrom')?.value,
        this.form.get('timeTo')?.value
      )
    ) {
      return false;
    }
    return true;
  }

  //#region HELPER CONVERTING HIGRI
  convertToHijriDynamic(datePairs: { gregorian: string; hijri: string }[]) {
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
  private syncDateConstraintsDynamic(
    issueControlName: string,
    dueControlName: string,
    clearOutOfRangeDue: boolean = true
  ) {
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

    if (
      clearOutOfRangeDue &&
      due &&
      (due > this.normalizeDate(new Date(this.maxEndDate)))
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
  private toDateOnly(value: Date | string): Date {
    const d = new Date(value);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  private get earliestConsumptiveStartDate(): Date | null {
    if (!this.consumptiveDates?.length) return null;
    return this.consumptiveDates
      .map((item) => this.toDateOnly(item.issueDateGregorian))
      .reduce((min, d) => (d < min ? d : min));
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
}
