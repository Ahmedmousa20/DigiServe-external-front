import { SYSTEM_SETTING_ENUM } from '@core/enums/system-setting-enum';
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
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import {
  minDaysFromTodayValidator,
  dateWithinDaysFromAnotherValidator,
} from '@shared/validators/custom-validators';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { timeAfterSibling } from '@shared/validators/custom-validators';

const TIME_TO_AFTER_FROM = timeAfterSibling('timeFrom');
@Component({
  selector: 'app-date',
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
  templateUrl: './summit-date-step.component.html',
  styleUrl: './date.component.scss',
})
export class SummitDateComponent implements OnInit, FormWizardStepComponent {
   //#region properties
   form!: FormGroup;
   forms!: FormGroup[]; // Add this required property
   stepper!: StepperApi;
   model: Informative = new Informative();
   systemSettingData: SystemSettings[] = [];
   seTtingOfNumberOfDates = {
     beforeYouPick: 7,
     maxEndDateCanChoose: 7,
   };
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
   private dialog = inject(MatDialog);
   private systemSettingHelperService = inject(SystemSettingHelperService);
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
   loadSystemSettings() {
     this.systemSettingData = this.systemSettingHelperService.getSystemSettingsResolverData(this.activatedRoute);
     this.seTtingOfNumberOfDates = {
       beforeYouPick: this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_BEFORE_EVENT_START),
       maxEndDateCanChoose: this.getSettingValue(SYSTEM_SETTING_ENUM.DAYS_EVENT_WILL_CONTINUE),
     };
      // this.minusOneDayFromDaysWillContinue();
   }
   private getSettingValue(settingId: SYSTEM_SETTING_ENUM): any | null {
     return this.systemSettingData?.find((s) => s.key === settingId)?.value ?? null;
   }

   // the duration setting counts the start day itself, so the last selectable end date is start + (duration - 1)
   private get maxEndDateOffset(): number {
     return Math.max(Number(this.seTtingOfNumberOfDates.maxEndDateCanChoose) - 1, 0);
   }
         //#region minus one day from (days avilable to choose  becouse logic exlude days which start with it
  //  minusOneDayFromDaysWillContinue(){
  //    this.seTtingOfNumberOfDates.maxEndDateCanChoose = this.seTtingOfNumberOfDates.maxEndDateCanChoose -1;
  //  }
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
     this.syncHijriFromGregorian();
     this.syncDateConstraints();
     this.applyEndDateConstraintsOnLoad();
     this.formInitialized = true;
   }

   private normalizeDate(date: Date): Date {
     if (!date) return new Date();
     return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
   }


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
       normalizedStart.getDate() + this.maxEndDateOffset
     );
     const endDate = this.form.get('dueDateGregorian')?.value;
     if (endDate) {
       const normalizedEnd = this.normalizeDate(new Date(endDate));
       if (normalizedEnd < this.normalizeDate(new Date(this.minEndDate)) || normalizedEnd > this.normalizeDate(new Date(this.maxEndDate))) {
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

   // The Hijri fields are always derived from the Gregorian dates, so recompute them for
   // data loaded into the form (copy, draft, edit). Dates changed by an employee come back
   // with the Hijri value saved as an ISO timestamp, e.g. "1448-04-28T00:00:00.000Z".
   private syncHijriFromGregorian(): void {
     const pairs = [
       ['issueDateGregorian', 'issueDateHijri'],
       ['dueDateGregorian', 'dueDateHijri'],
     ];
     for (const [gregorianKey, hijriKey] of pairs) {
       const gregorian = this.form.get(gregorianKey)?.value;
       if (gregorian) {
         this.form.get(hijriKey)?.setValue(convertDate(gregorian, 'g', 'h'), { emitEvent: false });
       }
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
     this.minStartDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + this.seTtingOfNumberOfDates.beforeYouPick);

     const rawIssue = this.form.get('issueDateGregorian')?.value;
     const issue = rawIssue ? this.normalizeDate(new Date(rawIssue)) : null;

     if (issue) {
       this.minEndDate = new Date(issue.getFullYear(), issue.getMonth(), issue.getDate());
       this.maxEndDate = new Date(issue.getFullYear(), issue.getMonth(), issue.getDate() + this.maxEndDateOffset);
     } else {
       this.minEndDate = new Date(this.minStartDate);
       this.maxEndDate = new Date(
         this.minStartDate.getFullYear(),
         this.minStartDate.getMonth(),
         this.minStartDate.getDate() + this.maxEndDateOffset
       );
     }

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

}
