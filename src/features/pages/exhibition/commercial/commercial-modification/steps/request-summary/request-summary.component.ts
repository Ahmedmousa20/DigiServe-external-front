import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { DatePipe } from '@angular/common';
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
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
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
  commercialModifiedInputs: any;
  placeDetailsForm: any;
  eventDetailsForm: any;
  eventDateForm: any;
  financialAmount: any;
  commercialModificationModel?: any;
  isLocalEvent =false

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
  paymentService = inject(SystemSettingsService);
  cd = inject(ChangeDetectorRef);
  ngOnInit() {
    this.initApplicantExternalNote();
    this.loadSummaryData();
    this.capapillity = this.localStorageService.get(LOCALSTORAGE_ENUM.LOCATION);
    this.city = this.localStorageService.get(LOCALSTORAGE_ENUM.CITY);
    this.loadCommercialModificationFromApi();
    this.loadPaymentFees();
    this.calculateFinalFeesOfModification();
  }

  loadCommercialModificationFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.commercial) {
      this.commercialModificationModel = list.commercial;
    } else {
      this.commercialModificationModel = list?.updateCommercialModification ?? null;
    }
  }

  loadSummaryData(): void {
    this.commercialModifiedInputs = this.stepper?.valueOf('commercial-modification-event-request');
    console.log(this.commercialModifiedInputs);
  }
  loadPaymentFees() {
    this.financialAmount = this.activatedRoute.snapshot.data['list']?.paymentFees ?? null;
    this.financialAmount = this.financialAmount;
  }
  calculateFinalFeesOfModification() {
    this.financialAmount =
      (this.commercialModifiedInputs.isDateChanged ? this.financialAmount?.modificatonDate : 0) +
      (this.commercialModifiedInputs.isPlaceChanged
        ? this.financialAmount?.modificatonLocation
        : 0);
  }
  //#region calc fees
  calcTypeOfEventIfLocalOrInternational() {
    const localAttendeesNumber =
      Number(this.commercialModificationModel?.commercialDetails?.localAttendeesNumber) || 0;
    const internationalAttendeesNumber =
      Number(this.commercialModificationModel?.commercialDetails?.internationalAttendeesNumber) ||
      0;
    const allowedInternationalNumber = localAttendeesNumber * 0.10;
    debugger;
    this.isLocalEvent = internationalAttendeesNumber <= allowedInternationalNumber;
  }
  getPaymentFeesOfService(): void {
    this.paymentService
      .getServicePriceByServiceId(SERVICE_TYPE_ENUM.COMMERCIAL, false)
      .subscribe({
        next: (servicePrice) => {
          this.financialAmount = servicePrice;
          this.calculateFinalFeesOfModification();
          this.cd.markForCheck();
        },
        error: (error) => {
          console.error('Error loading service price', error);
        },
      });
  }
  //#endregion
  getCityName(): string {
    const cityName = this.commercialModifiedInputs?.isPlaceChanged
      ? this.getLocalizedValue(this.city, 'subLookupEn')
      : this.getLocalizedValue(this.commercialModificationModel?.commercialDetails, 'cityNameEn');
    return cityName || this.translate.instant('WORKSHOP.ORDER_SUMMARY.NOT_SPECIFIED');
  }

  /**
   * The venue shown in the summary: the request's own one, unless this edit changes the
   * place. The stored LOCATION / CITY are shared by every request and are only written by
   * the place step, so a date-only edit must not read them.
   */
  private get summaryLocation(): Capapility | null {
    if (this.commercialModifiedInputs?.isPlaceChanged) return this.capapillity ?? null;
    const original = this.commercialModificationModel?.commercialDetails;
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
  async beforeNext(): Promise<boolean> {
    if (await this.stepper.isStepValid('order-summary')) {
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
