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
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { TermsAndConditionsModalComponent } from '@shared/components/shared-components/terms-and-conditions-modal/terms-and-conditions-modal.component';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { ActivatedRoute } from '@angular/router';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';
import { CheckIsAccountGovernmental } from '@shared/services/check-is-account-governmental.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
interface City {
  subLookupAr: string;
  subLookupEn: string;
}
interface Capapility {
  nameAr: string;
  nameEn: string;
}
export enum EventType {
  Workshop = 'workshop',
  Internship = 'internship',
  Lecture = 'lecture',
  Gathering = 'gathering',
}
@Component({
  selector: 'app-meeting-summary-step',
  standalone: true,
  imports: [
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    DatePipe,
    ValidationMessagesComponent,
  ],
  templateUrl: './meeting-summary-step.component.html',
  styleUrl: './meeting-summary-step.component.scss',
})
export class MeetingSummaryStepComponent implements OnInit, FormWizardStepComponent {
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
  eventNamesForm: any;
  financialAmount: any = PaymentSalaryServicesEnum.FORUM;
  // acc busniss
  staticFinalPrice = 0;

  isLocalEvent = false;
  //#region mode routes
  isUpdateMode = false;
  //#endregion

  service = inject(InformativeService);
  lookubService = inject(RegionService);
  languageService = inject(LanguageService);
  dialog = inject(MatDialog);
  translate = inject(TranslateService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  private localStorageService = inject(LocalStorageService);
  private activatedRoute = inject(ActivatedRoute);
  private systemSettingHelperService = inject(SystemSettingHelperService);
  checkIsAccountGovernmental = inject(CheckIsAccountGovernmental);
  SERVICE_FEES_ENUM = SERVICE_FEES_ENUM;

  ngOnInit() {
    this.loadSummaryData();
    this.capapillity = this.localStorageService.get(LOCALSTORAGE_ENUM.LOCATION);
    this.city = this.localStorageService.get(LOCALSTORAGE_ENUM.CITY);
    this.getTranslationKeyDefinitionToService();
    this.checkIsAccountGovernmental.checkIsAccountGovernmental();
    this.isUpdateMode = this.systemSettingHelperService.checkIfModeIsUpdate(this.activatedRoute);
    this.loadPaymentFees();
  }
  //#region get information of labels according to service
  private EVENT_LABELS_DEFINITIOIN_RULES: Record<string, string> = {
    lecture: 'LECTURE.LICENSE_TYPE.START_DATE_OF_LECTURE',
    workshop: 'INFORMATIVE.START_DATE',
    internship: 'INFORMATIVE.START_DATE',
    gathering: 'INFORMATIVE.START_DATE',
  };

  getTranslationKeyDefinitionToService() {
    const eventType = this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
    return eventType;
  }
  private getStepValue<T>(stepKey: string): T | null {
    return this.stepper?.valueOf<T>(stepKey);
  }
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  loadSummaryData(): void {
    // Get data from all previous steps
    this.eventDetailsForm = this.stepper?.valueOf('event-details');
    this.placeDetailsForm = this.stepper?.valueOf('event-location');
    this.eventDetailsForm = this.stepper?.valueOf('event-details');
    this.eventNamesForm = this.stepper?.valueOf('event-names');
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
  //#region handle payment fees of service
  loadPaymentFees() {
    this.financialAmount = this.activatedRoute.snapshot.data['list']?.paymentFees ?? null;
    this.financialAmount = this.financialAmount.new;
  }
  openUnableModalToSubmit(): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '1024px',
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
    maxWidth: '1024px',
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
}
