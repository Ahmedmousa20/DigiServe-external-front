import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { TermsAndConditionsModalComponent } from '@shared/components/shared-components/terms-and-conditions-modal/terms-and-conditions-modal.component';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';
import { CheckIsAccountGovernmental } from '@shared/services/check-is-account-governmental.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { ActivatedRoute } from '@angular/router';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
interface City {
  subLookupAr: string;
  subLookupEn: string;
}
interface Capapility {
  nameAr: string;
  nameEn: string;
}
@Component({
  selector: 'app-consumptive-summary',
  imports: [
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    DatePipe,
    CommonModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './consumptive-summary.component.html',
  styleUrl: './consumptive-summary.component.scss',
})
export class ConsumptiveSummaryComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;

  allSteps!: any;
  capapillity?: Capapility;
  city?: City;
  languageEnum = LANGUAGE_ENUM;
  eventVenue?: any;
  attendanceForm: any;
  placeDetailsForm: any;
  eventDetailsForm: any;
  eventDateForm: any;
  financialAmount :any = 0;
  //#region mode routes
  isUpdateMode = false;
  //#endregion
  service = inject(InformativeService);
  lookubService = inject(RegionService);
  languageService = inject(LanguageService);
  dialog = inject(MatDialog);
  private calendarAttachments = inject(CalendarAttachmentsService);
  private cd = inject(ChangeDetectorRef);
  translate = inject(TranslateService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  private localStorageService = inject(LocalStorageService);
  checkIsAccountGovernmental = inject(CheckIsAccountGovernmental);
  systemSettingHelperService = inject(SystemSettingHelperService);
  activatedRoute = inject(ActivatedRoute);
  SERVICE_FEES_ENUM = SERVICE_FEES_ENUM;

  ngOnInit() {
    this.loadSummaryData();
    this.capapillity = this.localStorageService.get(LOCALSTORAGE_ENUM.LOCATION);
    this.city = this.localStorageService.get(LOCALSTORAGE_ENUM.CITY);
    this.checkIsAccountGovernmental.checkIsAccountGovernmental();
    this.isUpdateMode = this.systemSettingHelperService.checkIfModeIsUpdate(this.activatedRoute);
    this.loadPaymentFees()
    this.syncTotalPaymentValue();
  }
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
     loadPaymentFees(){
     this.financialAmount = this.activatedRoute.snapshot.data['list']?.paymentFees ?? null ;
     this.financialAmount = this.financialAmount?.new
    }

  /**
   * Recalculates the fees from the dates the applicant picked (price per started
   * week, same rule as the date step) and writes them back to the date step, so
   * the shown amount and the saved one match even when the stored value is stale
   * (e.g. a copied request whose date step was never passed with "Next").
   */
  private syncTotalPaymentValue(): void {
    const days = this.getSelectedEventDays();
    const pricePerWeek = Number(this.financialAmount) || 0;
    const total = days > 0 ? Math.ceil(days / 7) * pricePerWeek : 0;

    this.stepper?.formOf('consumptive-event-date')?.patchValue(
      { totalPaymentValue: String(total) },
      { emitEvent: false }
    );
    if (this.eventDateForm) {
      this.eventDateForm = { ...this.eventDateForm, totalPaymentValue: String(total) };
    }
  }

  private getSelectedEventDays(): number {
    const date = this.eventDateForm;
    if (!date) return 0;
    if (date.isEventHeldOnSeparateDays) {
      return (date.consumptiveDates ?? []).reduce(
        (acc: number, item: any) =>
          acc + this.daysBetween(item?.issueDateGregorian, item?.dueDateGregorian),
        0
      );
    }
    return this.daysBetween(date.issueDateGregorian, date.dueDateGregorian);
  }

  private daysBetween(start: unknown, end: unknown): number {
    if (!start || !end) return 0;
    const diff = new Date(end as any).getTime() - new Date(start as any).getTime();
    return Number.isNaN(diff) ? 0 : Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
  }

  private getStepValue<T>(stepKey: string): T | null {
    return this.stepper?.valueOf<T>(stepKey);
  }

  loadSummaryData(): void {
    // Get data from all previous steps
    this.attendanceForm = this.stepper?.valueOf('consumptive-event-attendance');
    this.placeDetailsForm = this.stepper?.valueOf('consumptive-event-location');
    this.eventDetailsForm = this.stepper?.valueOf('consumptive-event-details');
    this.eventDateForm = this.stepper?.valueOf('consumptive-event-date');
  }
  getCityName(): string {
    return this.city
      ? this.getLocalizedValue(this.city, 'subLookupEn')
      : this.translate.instant('WORKSHOP.ORDER_SUMMARY.NOT_SPECIFIED');
  }

  getLocationName(): string {
    return this.capapillity
      ? this.getLocalizedValue(this.capapillity, 'nameEn')
      : this.translate.instant('WORKSHOP.ORDER_SUMMARY.NOT_SPECIFIED');
  }

  openUnableModalToSubmit(): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.AT_LEAST_ONE_PRODUCT_REQUIRED',
      },
    });
  }
  async beforeNext(): Promise<boolean> {
    if (await this.stepper.isStepValid('consumptive-order-summary')) {
      this.openUnableModalToSubmit();
      return false;
    }
    return true;
  }
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  openModal(): void {
    const dialogRef = this.dialog.open(GenericSummaryModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
  openTermsAndConditions(): void {
    const dialogRef = this.dialog.open(TermsConditionsModalComponent as any, this.dialogSize);

    dialogRef.afterClosed().subscribe((result: boolean) => {
      this.form.get('agreeToTermsAndConditions')?.setValue(!!result);
    });
  }

  openCalendarAttachments(event: Event): void {
    this.calendarAttachments.handleApprovalChange(
      event,
      this.form,
      'addedToElectronicPortalCalendar',
      () => this.cd.markForCheck()
    );
  }

  /**
   * Whether the link to the calendar documents is shown: whenever the form
   * holds any, whether the request came with them or they were picked in this
   * visit. It opens them for editing, so the poster, images and video can be
   * replaced without unticking the checkbox and starting over.
   */
  get canOpenCalendarDocs(): boolean {
    return this.calendarAttachments.hasDocs(this.form);
  }

  openCalendarDocs(): void {
    this.calendarAttachments.openDocs(this.form, 'addedToElectronicPortalCalendar');
  }
}
