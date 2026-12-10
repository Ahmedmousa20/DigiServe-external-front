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

 import { ServiceFees } from '@core/services/SystemSettings/system-settings.service';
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
  informativeModifiedInputs: any;
  placeDetailsForm: any;
  eventDetailsForm: any;
  eventDateForm: any;
  financialAmount : any;
  informativeModificationModel?: any;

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
    this.loadInformativeModificationV2FromApi();
    this.loadPaymentFees();
    this.calculateFinalFeesOfModification();
  }

  loadInformativeModificationV2FromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.informative) {
      this.informativeModificationModel = list.informative;
    } else {
      this.informativeModificationModel = list?.updateInformativeModification ?? null;
    }
  }

  loadSummaryData(): void {
    this.informativeModifiedInputs = this.stepper?.valueOf('informative-modification-v2-event-request');
    console.log(this.informativeModifiedInputs);
  }
     loadPaymentFees(){
     this.financialAmount = this.activatedRoute.snapshot.data['list']?.paymentFees ?? null ;
     this.financialAmount = this.financialAmount
    }
  calculateFinalFeesOfModification() {
    this.financialAmount =
      (this.informativeModifiedInputs.isDateChanged ?  this.financialAmount?.modificatonDate : 0) +
      (this.informativeModifiedInputs.isPlaceChanged ? this.financialAmount?.modificatonLocation : 0);
  }

  getCityName(): string {
    const cityName = this.informativeModifiedInputs?.isPlaceChanged
      ? this.getLocalizedValue(this.city, 'subLookupEn')
      : this.getLocalizedValue(this.informativeModificationModel?.informativeDetails, 'cityNameEn');
    return cityName || this.translate.instant('WORKSHOP.ORDER_SUMMARY.NOT_SPECIFIED');
  }

  /**
   * The venue shown in the summary: the request's own one, unless this edit changes the
   * place. The stored LOCATION / CITY are shared by every request and are only written by
   * the place step, so a date-only edit must not read them.
   */
  private get summaryLocation(): Capapility | null {
    if (this.informativeModifiedInputs?.isPlaceChanged) return this.capapillity ?? null;
    const original = this.informativeModificationModel?.informativeDetails;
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
