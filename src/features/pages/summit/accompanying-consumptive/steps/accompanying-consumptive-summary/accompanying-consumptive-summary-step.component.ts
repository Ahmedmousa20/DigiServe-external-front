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
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { TermsAndConditionsModalComponent } from '@shared/components/shared-components/terms-and-conditions-modal/terms-and-conditions-modal.component';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { ActivatedRoute } from '@angular/router';
import { CheckIsAccountGovernmental } from '@shared/services/check-is-account-governmental.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { agreementRequiredValidator } from '@shared/validators/custom-validators';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import {
  SUMMARY_EMPTY_VALUE,
  hasSummaryFeeData,
  resolveSummaryCity,
  resolveSummaryLocation,
  summaryTotalAttendees,
  summaryValue,
} from '../../../shared-steps/summit-summary-step/summit-summary-display';
interface City {
  subLookupAr: string;
  subLookupEn: string;
}
interface Capapility {
  nameAr: string;
  nameEn: string;
}
@Component({
  selector: 'app-summary',
  imports: [
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    DatePipe,
    ValidationMessagesComponent,
  ],
  templateUrl: './accompanying-consumptive-summary-step.component.html',
  styleUrl: './accompanying-consumptive-summary-step.component.scss',
})
export class AccompanyingConsumptiveSummaryComponent implements OnInit, FormWizardStepComponent {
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
  eventSpeakersForm: any;
  eventParticipating: any;
  financialAmount = PaymentSalaryServicesEnum.FORUM;
  SERVICE_FEES_ENUM = SERVICE_FEES_ENUM;

  isLocalEvent = false;
  //#region mode routes
  isUpdateMode = false;
  //#endregion

  service = inject(InformativeService);
  lookubService = inject(RegionService);
  languageService = inject(LanguageService);
  dialog = inject(MatDialog);
  private calendarAttachments = inject(CalendarAttachmentsService);
  translate = inject(TranslateService);
  paymentService = inject(SystemSettingsService);

  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  private localStorageService = inject(LocalStorageService);
  private activatedRoute = inject(ActivatedRoute);
  private systemSettingHelperService = inject(SystemSettingHelperService);
  checkIsAccountGovernmental = inject(CheckIsAccountGovernmental);
  cd = inject(ChangeDetectorRef);

  ngOnInit() {
    [
      'isFeesNonRefundableAfterApproval',
      'confirmInformationAccuracy',
      'agreeAllocateSpaceForFamiliesAndArtisans',
      'agreeToTermsAndConditions',
    ].forEach((key) => {
      this.form.get(key)?.setValidators(agreementRequiredValidator());
      this.form.get(key)?.updateValueAndValidity();
    });
    this.loadSummaryData();
    this.loadPlaceNames();
    this.checkIsAccountGovernmental.checkIsAccountGovernmental();
    this.isUpdateMode = this.systemSettingHelperService.checkIfModeIsUpdate(this.activatedRoute);
    // this.calcTypeOfEventIfLocalOrInternational();
    this.getPaymentFeesOfService();
  }
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  private getStepValue<T>(stepKey: string): T | null {
    return this.stepper?.valueOf<T>(stepKey);
  }

  loadSummaryData(): void {
    // Get data from all previous steps
    this.attendanceForm = this.stepper?.valueOf('event-attendance');
    this.placeDetailsForm = this.stepper?.valueOf('event-location');
    this.eventDetailsForm = this.stepper?.valueOf('event-details');
    this.eventDateForm = this.stepper?.valueOf('event-date');
    this.eventSpeakersForm = this.stepper?.valueOf('event-speakers');
    this.eventParticipating = this.stepper?.valueOf('event-participantion');
  }
  /** City and venue of this request (never a stale value saved by an earlier request). */
  private loadPlaceNames(): void {
    resolveSummaryCity(
      this.placeDetailsForm,
      this.localStorageService.get(LOCALSTORAGE_ENUM.CITY),
      (regionId) => this.lookubService.getSubLookupByLookupId(regionId)
    ).subscribe((city) => {
      this.city = city;
      this.cd.markForCheck();
    });
    resolveSummaryLocation(
      this.placeDetailsForm,
      this.localStorageService.get(LOCALSTORAGE_ENUM.LOCATION),
      (cityId) => this.service.getCapabilitiesHeadquarters(cityId)
    ).subscribe((location) => {
      this.capapillity = location;
      this.cd.markForCheck();
    });
  }

  /** The value, or "-" when it was not filled in. */
  display(value: unknown): unknown {
    return summaryValue(value);
  }

  getTotalAttendees(): number | string {
    return summaryTotalAttendees(this.attendanceForm);
  }

  /** The fee is "-" until the attendance numbers are filled in. */
  hasFeeData(): boolean {
    return hasSummaryFeeData(this.attendanceForm);
  }

  readonly emptyValue = SUMMARY_EMPTY_VALUE;

  getCityName(): string {
    return this.city ? this.getLocalizedValue(this.city, 'subLookupEn') : SUMMARY_EMPTY_VALUE;
  }

  getLocationName(): string {
    return this.capapillity
      ? this.getLocalizedValue(this.capapillity, 'nameEn')
      : this.translate.instant('WORKSHOP.ORDER_SUMMARY.NOT_SPECIFIED');
  }

  // calcTypeOfEventIfLocalOrInternational() {
  //   debugger
  //   const localAttendeesNumber = Number(this.attendanceForm?.localAttendeesNumber) || 0;

  //   const internationalAttendeesNumber =
  //     Number(this.attendanceForm?.internationalAttendeesNumber) || 0;

  //   const attendeesTotal = localAttendeesNumber + internationalAttendeesNumber;

  //   const percent = 0.15;

  //   const speakersCountriesCount =
  //     this.eventSpeakersForm?.summitParticipatingCountries?.length || 0;

  //   const localFemaleSpeakersCount = Number(this.eventSpeakersForm?.localFemaleSpeakersCount) || 0;

  //   const localMaleSpeakersCount = Number(this.eventSpeakersForm?.localMaleSpeakersCount) || 0;

  //   const internationalFemaleSpeakersCount =
  //     Number(this.eventSpeakersForm?.internationalFemaleSpeakersCount) || 0;

  //   const internationalMaleSpeakersCount =
  //     Number(this.eventSpeakersForm?.internationalMaleSpeakersCount) || 0;

  //   const internationalSpeakersTotal =
  //     internationalFemaleSpeakersCount + internationalMaleSpeakersCount;

  //   const totalParticipants =
  //     localFemaleSpeakersCount +
  //     localMaleSpeakersCount +
  //     internationalFemaleSpeakersCount +
  //     internationalMaleSpeakersCount +
  //     localAttendeesNumber +
  //     internationalAttendeesNumber;

  //   const isInternationalByAttendees =
  //     attendeesTotal > 0 && internationalAttendeesNumber / attendeesTotal > percent;

  //   const isInternationalBySpeakers =
  //     totalParticipants > 0 && internationalSpeakersTotal / totalParticipants > percent;

  //   //#region isAccompanyingConsumptive participation
  //   const localParticipantsCount = Number(this.eventParticipating?.localParticipantsCount) || 0;

  //   const internationalParticipantsCount =
  //     Number(this.eventParticipating?.internationalParticipantsCount) || 0;

  //   const participantsTotal = localParticipantsCount + internationalParticipantsCount;

  //   const isInternationalByAccompanyingConsumptiveParticipation =
  //     participantsTotal > 0 &&
  //     internationalParticipantsCount / participantsTotal > percent;
  //   //#endregion
  //   const isInternationalEvent = isInternationalByAccompanyingConsumptiveParticipation ||
  //     isInternationalByAttendees || isInternationalBySpeakers || speakersCountriesCount > 3;

  //   this.isLocalEvent = !isInternationalEvent;
  // }
  getWhichServiceIstand() {
    return this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
  }
  private serviceRouteMap = {
    accompanyingCommercial: SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL,
    conference: SERVICE_TYPE_ENUM.CONFERENCE,
    forum: SERVICE_TYPE_ENUM.FORUM,
    seminar: SERVICE_TYPE_ENUM.SEMINAR,
    accompanyingConsumptive: SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE,
  };
  getPaymentFeesOfService(): void {
    debugger;
    const routeName = this.getWhichServiceIstand();
    const serviceType = this.serviceRouteMap[routeName as keyof typeof this.serviceRouteMap];
    if (!serviceType) {
      console.error('Service type not found for route:', routeName);
      return;
    }
    this.paymentService.getServicePriceByServiceId(serviceType, true).subscribe({
      next: (servicePrice) => {
        this.financialAmount = servicePrice.new;
        this.cd.markForCheck();
      },
      error: (error) => {
        console.error('Error loading service price', error);
      },
    });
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
