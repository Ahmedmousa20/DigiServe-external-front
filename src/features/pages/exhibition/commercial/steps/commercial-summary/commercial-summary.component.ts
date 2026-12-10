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
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';
import { ServiceFees, SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { CheckIsAccountGovernmental } from '@shared/services/check-is-account-governmental.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { ActivatedRoute } from '@angular/router';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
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
  selector: 'app-commercial-summary',
  imports: [
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    DatePipe,
    ValidationMessagesComponent,
  ],
  templateUrl: './commercial-summary.component.html',
  styleUrl: './commercial-summary.component.scss',
})
export class CommercialSummaryComponent implements OnInit, FormWizardStepComponent {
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
  eventParticipation?: any;
  financialAmount = PaymentSalaryServicesEnum.COMMERCIAL;
  //#region mode routes
  isUpdateMode = false;
  isLocalEvent = false;
  //#endregion
  service = inject(InformativeService);
  lookubService = inject(RegionService);
  languageService = inject(LanguageService);
  dialog = inject(MatDialog);
  private calendarAttachments = inject(CalendarAttachmentsService);
  translate = inject(TranslateService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  private localStorageService = inject(LocalStorageService);
  paymentService = inject(SystemSettingsService);
  checkIsAccountGovernmental = inject(CheckIsAccountGovernmental);
  systemSettingHelperService = inject(SystemSettingHelperService);
  activatedRoute = inject(ActivatedRoute);
  cd = inject(ChangeDetectorRef);
  SERVICE_FEES_ENUM = SERVICE_FEES_ENUM;

  ngOnInit() {
    this.loadSummaryData();
    this.capapillity = this.localStorageService.get(LOCALSTORAGE_ENUM.LOCATION);
    this.city = this.localStorageService.get(LOCALSTORAGE_ENUM.CITY);
    this.checkIsAccountGovernmental.checkIsAccountGovernmental();
    this.isUpdateMode = this.systemSettingHelperService.checkIfModeIsUpdate(this.activatedRoute);
    this.calcTypeOfEventIfLocalOrInternational();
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
    this.attendanceForm = this.stepper?.valueOf('commercial-event-attendance');
    this.placeDetailsForm = this.stepper?.valueOf('commercial-event-location');
    this.eventDetailsForm = this.stepper?.valueOf('commercial-event-details');
    this.eventDateForm = this.stepper?.valueOf('commercial-event-date');
    this.eventParticipation = this.stepper?.valueOf('commercial-event-preview');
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
  //#region calc fees
  calcTypeOfEventIfLocalOrInternational() {
    const percent = 0.1;

    //#region attendees
    const localAttendeesNumber = Number(this.attendanceForm?.localAttendeesNumber) || 0;

    const internationalAttendeesNumber =
      Number(this.attendanceForm?.internationalAttendeesNumber) || 0;

    const totalAttendees = localAttendeesNumber + internationalAttendeesNumber;

    const isInternationalByAttendees =
      totalAttendees > 0 && internationalAttendeesNumber / totalAttendees > percent;
    //#endregion

    //#region participation
    const localParticipation = Number(this.eventParticipation?.localParticipantsCount) || 0;

    const internationalParticipation =
      Number(this.eventParticipation?.internationalParticipantsCount) || 0;

    const totalParticipation = localParticipation + internationalParticipation;

    const isInternationalByParticipation =
      totalParticipation > 0 && internationalParticipation / totalParticipation > percent;
    //#endregion

    const isInternationalEvent = isInternationalByAttendees || isInternationalByParticipation;

    this.isLocalEvent = !isInternationalEvent;
  }
  getPaymentFeesOfService(): void {
    this.paymentService
      .getServicePriceByServiceId(SERVICE_TYPE_ENUM.COMMERCIAL, this.isLocalEvent)
      .subscribe({
        next: (servicePrice) => {
          this.financialAmount = servicePrice.new;
          this.cd.markForCheck();
        },
        error: (error) => {
          console.error('Error loading service price', error);
        },
      });
  }
  //#endregion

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
