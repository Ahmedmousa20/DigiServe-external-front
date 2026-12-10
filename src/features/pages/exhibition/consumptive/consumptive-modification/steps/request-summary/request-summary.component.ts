import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { InformativeService } from '@core/services/features/exhibition/informative-service'; // Or ConsumptiveService?
import { RegionService } from '@core/services/lookups/region.service';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ModificationSummaryDetailsComponent } from '@shared/components/modification-summary-details/modification-summary-details.component';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';

interface City {
  subLookupAr: string;
  subLookupEn: string;
}
interface Capapility {
  nameAr: string;
  nameEn: string;
}
@Component({
  selector: 'app-request-summary',
  imports: [
    TranslateModule,
    ModificationSummaryDetailsComponent,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    DatePipe,
    CommonModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './request-summary.component.html',
  styleUrl: './request-summary.component.scss',
})
export class RequestSummaryComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;

  allSteps!: any;
  capapillity?: Capapility;
  city?: City;
  languageEnum = LANGUAGE_ENUM;
  eventVenue?: any;
  consumptiveModifiedInputs: any;
  placeDetailsForm: any;
  eventDetailsForm: any;
  eventDateForm: any;
  financialAmount = 1000;
  consumptiveModificationModel?: any;
  fees: any = 0;

  service = inject(InformativeService);
  lookubService = inject(RegionService);
  languageService = inject(LanguageService);
  dialog = inject(MatDialog);
  translate = inject(TranslateService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  private localStorageService = inject(LocalStorageService);
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  isUpdateMode = false;
  private calendarAttachments = inject(CalendarAttachmentsService);
  private cd = inject(ChangeDetectorRef);
  ngOnInit() {
    this.initApplicantExternalNote();
    this.loadSummaryData();
    this.capapillity = this.localStorageService.get(LOCALSTORAGE_ENUM.LOCATION);
    this.city = this.localStorageService.get(LOCALSTORAGE_ENUM.CITY);
    this.loadConsumptiveModificationFromApi();
    this.loadPaymentFees();
    this.calculateFinalFeesOfModification();
  }

  loadConsumptiveModificationFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.consumptive) {
      this.consumptiveModificationModel = list.consumptive;
    } else {
      this.consumptiveModificationModel = list?.updateConsumptiveModification ?? null;
    }
  }

  loadSummaryData(): void {
    // Check ID match
    this.consumptiveModifiedInputs = this.stepper?.valueOf(
      'consumptive-modification-event-request'
    );
    console.log(this.consumptiveModifiedInputs);
  }
  // this fn not used -------
  // calculateFinalFeesOfModification() {
  //   debugger;
  //   const basePayment =
  //     Number(this.consumptiveModificationModel?.consumptiveDate?.totalPaymentValue) || 0;

  //   const totalPaymentValueAfterModification =
  //     Number(this.consumptiveModifiedInputs?.totalPaymentValue) || 0;

  //   const dateFee = this.consumptiveModifiedInputs?.isDateChanged ? this.fees?.modificatonDate : 0;

  //   const placeFee = this.consumptiveModifiedInputs?.isPlaceChanged
  //     ? this.fees?.modificatonLocation
  //     : 0;

  //   if (!this.consumptiveModifiedInputs?.isEventHeldOnSeparateDays) {
  //     this.financialAmount = dateFee + placeFee;
  //     this.stepper?.formOf('consumptive-modification-event-request')?.patchValue({
  //       totalPaymentValue: String(this.financialAmount),
  //     });
  //     // return;
  //   }
  //   debugger;
  //   if (
  //     this.consumptiveModificationModel?.consumptiveDate?.totalDays ==
  //     Number(
  //       this.calculateDaysInclusive(
  //         this.consumptiveModifiedInputs?.issueDateGregorian,
  //         this.consumptiveModifiedInputs?.dueDateGregorian
  //       )
  //     )
  //   ) {
  //     this.financialAmount = dateFee + placeFee;
  //   } else {
  //     this.financialAmount =
  //       Number(this.consumptiveModifiedInputs?.totalPaymentValue) + dateFee + placeFee;
  //   }
  //   this.stepper?.formOf('consumptive-modification-event-request')?.patchValue({
  //     totalPaymentValue: String(this.financialAmount),
  //   });
  // }
  calculateFinalFeesOfModification() {
    const dateFee = this.consumptiveModifiedInputs?.isDateChanged
      ? Number(this.fees?.modificatonDate || 0)
      : 0;

    const placeFee = this.consumptiveModifiedInputs?.isPlaceChanged
      ? Number(this.fees?.modificatonLocation || 0)
      : 0;

    const modificationFees = dateFee + placeFee;

    // عدد الأيام القديمة
    const oldDays = Number(this.consumptiveModificationModel?.consumptiveDate?.totalDays) || 0;
    let newDays = 0;
    // عدد الأيام الجديدة
    if (this.consumptiveModifiedInputs?.isEventHeldOnSeparateDays) {
      newDays = this.totalDaysOfConsumptiveDatesSelected;
    } else {
      newDays = this.calculateDaysInclusive(
        this.consumptiveModifiedInputs?.issueDateGregorian,
        this.consumptiveModifiedInputs?.dueDateGregorian
      );
    }

    // مدة الدورة وسعرها
    const daysPerCycle = 7;
    const cyclePrice = Number(this.fees?.new || 0);

    const oldCycles = Math.ceil(oldDays / daysPerCycle);
    const newCycles = Math.ceil(newDays / daysPerCycle);

    // عدد الدورات الإضافية فقط
    const extraCycles = Math.max(0, newCycles - oldCycles);

    // المبلغ المطلوب للدورات الجديدة فقط
    const additionalPayment = extraCycles * cyclePrice;

    this.financialAmount = additionalPayment + modificationFees;

    this.stepper?.formOf('consumptive-modification-event-request')?.patchValue({
      totalPaymentValue: String(this.financialAmount),
    });
  }
  //--------------------

  //#region calc fees
  loadPaymentFees() {
    this.fees = this.activatedRoute.snapshot.data['list']?.paymentFees ?? null;
    this.fees = this.fees;
  }
  calculateFinalFees() {
    debugger;
    this.fees =
      (this.consumptiveModifiedInputs.isDateChanged ? this.fees?.modificatonDate : 0) +
      (this.consumptiveModifiedInputs.isPlaceChanged ? this.fees?.modificatonLocation : 0);
  }

  // TOTAL DAYS OF ALL CONSUMPTIVE DATES WHICH SELECTED
  get totalDaysOfConsumptiveDatesSelected(): number {
    return (
      this.consumptiveModifiedInputs?.consumptiveDates?.reduce((acc: number, item: any) => {
        const start = new Date(item.issueDateGregorian);
        const end = new Date(item.dueDateGregorian);
        const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        return acc + diff;
      }, 0) ?? 0
    );
  }

  calculateDaysInclusive(startDate: Date | string, endDate: Date | string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diffInMs = Math.abs(end.getTime() - start.getTime());

    return Math.floor(diffInMs / (1000 * 60 * 60 * 24)) + 1;
  }
  //#endregion

  getCityName(): string {
    const cityName = this.consumptiveModifiedInputs?.isPlaceChanged
      ? this.getLocalizedValue(this.city, 'subLookupEn')
      : this.getLocalizedValue(this.consumptiveModificationModel?.consumptiveDetails, 'cityNameEn');
    return cityName || this.translate.instant('WORKSHOP.ORDER_SUMMARY.NOT_SPECIFIED');
  }

  /**
   * The venue shown in the summary: the request's own one, unless this edit changes the
   * place. The stored LOCATION / CITY are shared by every request and are only written by
   * the place step, so a date-only edit must not read them.
   */
  private get summaryLocation(): Capapility | null {
    if (this.consumptiveModifiedInputs?.isPlaceChanged) return this.capapillity ?? null;
    const original = this.consumptiveModificationModel?.consumptiveDetails;
    return original?.locationNameAr || original?.locationNameEn
      ? { nameAr: original.locationNameAr, nameEn: original.locationNameEn }
      : null;
  }

  get hasLocation(): boolean {
    return !!this.summaryLocation;
  }

  getLocationName(): string {
    return (
      this.getLocalizedValue(this.summaryLocation, 'nameEn') ||
      this.translate.instant('WORKSHOP.ORDER_SUMMARY.NOT_SPECIFIED')
    );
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
      this.form.get('isTermsAndConditions')?.setValue(!!result);
    });
  }

  //#region handle notes of applicant
  // الملاحظات تظهر بس لما الطلب يكون راجع للمنظم لاستكمال المتطلبات (راوت الـ update)
  // وبتتبعت للباك اند تحت note.externalMessage
  private initApplicantExternalNote(): void {
    this.isUpdateMode = this.router.url.includes('/update/');
    if (!this.isUpdateMode) return;
  }

  getExternalNoteControl(): FormControl {
    return this.form?.get('note.externalMessage') as FormControl;
  }
  //#endregion

  //#region portal calendar
  openCalendarAttachments(event: Event): void {
    this.calendarAttachments.handleApprovalChange(
      event,
      this.form,
      'addedToElectronicPortalCalendar',
      () => this.cd.markForCheck()
    );
  }

  /**
   * The link shows whenever the form holds calendar documents - the ones a
   * modification request returned for completion of requirements came with, or
   * ones picked in this visit - and opens them for editing.
   */
  get canOpenCalendarDocs(): boolean {
    return this.calendarAttachments.hasDocs(this.form);
  }

  openCalendarDocs(): void {
    this.calendarAttachments.openDocs(this.form, 'addedToElectronicPortalCalendar');
  }
  //#endregion
}
