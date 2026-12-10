import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ModificationSummaryDetailsComponent } from '@shared/components/modification-summary-details/modification-summary-details.component';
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
  selector: 'app-meeting-modifications-request-summary-step',
  standalone: true,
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
  templateUrl: './meeting-modifications-request-summary-step.component.html',
  styleUrl: './meeting-modifications-request-summary-step.component.scss',
})
export class MeetingModificationsRequestSummaryStepComponent
  implements OnInit, FormWizardStepComponent
{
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
  financialAmount : any = 0;
  modificationModel?: any;
  staticFinalPrice = 0;
  totalAttendees = 0;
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
  ngOnInit() {
    this.initApplicantExternalNote();
    this.loadSummaryData();
    this.capapillity = this.localStorageService.get(LOCALSTORAGE_ENUM.LOCATION);
    this.city = this.localStorageService.get(LOCALSTORAGE_ENUM.CITY);
    this.loadCommercialModificationFromApi();
    this.loadPaymentFees();
    this.calculateFinalFeesOfModification();
  }
  //#region calc fees
  loadPaymentFees() {
    this.financialAmount = this.activatedRoute.snapshot.data['list']?.paymentFees ?? null;
    this.financialAmount = this.financialAmount;
  }
  calculateFinalFeesOfModification() {
    debugger
    this.financialAmount =
      (this.commercialModifiedInputs.isDateChanged ? this.financialAmount?.modificatonDate : 0) +
      (this.commercialModifiedInputs.isPlaceChanged
        ? this.financialAmount?.modificatonLocation
        : 0);
  }
  //#endregion

  loadCommercialModificationFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.meetingMainData) {
      this.modificationModel = list?.meetingMainData;
      this.totalAttendees =
        this.modificationModel?.meetingRequestCategoryAndAddressModel?.localAttendeesNumber +
        this.modificationModel?.meetingRequestDetails?.internationalAttendeesNumber;
    } else {
      this.modificationModel = list?.updateMeetingModification ?? null;
      this.totalAttendees =
        this.modificationModel?.meetingRequestDetails?.localAttendeesNumber +
        this.modificationModel?.meetingRequestDetails?.internationalAttendeesNumber;
    }
  }

  loadSummaryData(): void {
    this.commercialModifiedInputs = this.stepper?.valueOf('modification-event-request');
    console.log(this.commercialModifiedInputs);
  }

  getCityName(): string {
    const city = this.commercialModifiedInputs?.isPlaceChanged
      ? this.city
      : this.modificationModel?.meetingRequestDetails?.city;
    return (
      this.getLocalizedValue(city, 'subLookupEn') ||
      this.translate.instant('WORKSHOP.ORDER_SUMMARY.NOT_SPECIFIED')
    );
  }

  /**
   * The venue shown in the summary: the request's own one, unless this edit changes the
   * place. The stored LOCATION / CITY are shared by every request and are only written by
   * the place step, so a date-only edit must not read them.
   */
  private get summaryLocation(): Capapility | null {
    if (this.commercialModifiedInputs?.isPlaceChanged) return this.capapillity ?? null;
    const original = this.modificationModel?.meetingRequestDetails?.location;
    return original?.nameAr || original?.nameEn ? original : null;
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
      this.form.get('conditionsAndTermsApproval')?.setValue(!!result);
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
}
