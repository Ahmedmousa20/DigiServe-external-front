import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn } from '@angular/forms';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { Router } from '@angular/router';
import {
  HEAD_QUARTER_TYPE_ENUM,
  OWNER_SHIP_OF_THE_ESTABLISHMENT_ENUM,
} from '@core/enums/head-quarter-enum';
import { LOCATION_CATEGORY_VALUES_PERMENAT } from '@core/enums/location-category-enum';
import { CompanyInquiryService } from '@core/services/features/company-inquiry-register.service';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { HostingVenueService } from '@core/services/auth/hosting-venue.service';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { setRequiredForControls } from '@core/utils/general-helper';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { FileUploadComponent } from '@shared/file-upload';
import { GenericActiveLabelBadge } from '@shared/generic-active-label/generic-active-label.component';
import { GenericSelectComponent } from '@shared/generic-select/generic-select.component';
import { EnumService } from '@shared/models/shared/services/process/process.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { ReturnedRequestNoteComponent } from '@shared/returned-request-note/returned-request-note.component';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';

interface LicenseData {}

@Component({
  selector: 'app-registration-data',
  imports: [
    InputText,
    Select,
    InputNumber,
    ValidationMessagesComponent,
    FileUploadComponent,
    TranslateModule,
    ReactiveFormsModule,
    GenericSelectComponent,
    DatePipe,
    DatePickerModule,
    ReturnedRequestNoteComponent,
  ],
  templateUrl: './registration-data.component.html',
  styleUrl: './registration-data.component.scss',
})
export class RegistrationDataComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;
  //#region type of location which is permanent or temporary
  // نوع المنشأة
  typeLocationList = [
    {
      nameAr: 'منشأه دائمه',
      nameEn: 'Permanent Establishment',
      id: HEAD_QUARTER_TYPE_ENUM.PERMANENT,
    },
    {
      nameAr: 'منشأه مؤقته',
      nameEn: 'Temporary Establishment',
      id: HEAD_QUARTER_TYPE_ENUM.TEMPORARY,
    },
  ];
  //#endregion

  isGovernmental = false;
  companyRegisteredList: any;
  dataOfEntityTypeObject: any;
  licenseData: LicenseData = [];
  /** CR holds MoC activity 823006 (تشغيل مراكز ومرافق المعارض والمؤتمرات); set from the verify-entity inquiry. */
  hasExhibitionCentersActivity = true;

  //#region Dependencies
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);
  private companyInquiryService = inject(CompanyInquiryService);
  enumValueService = inject(EnumValueService);
  localStorageService = inject(LocalStorageService);
  store = inject(InquiryStore);
  hostingVenuesService = inject(HostingVenueService);
  languageService = inject(LanguageService);
  getArAndEnProprety = this.languageService.getPropretyArAndEnDynamic;

  //#endregion

  ngOnInit(): void {
    debugger;
    this.isGovernmental = this.store.TypeOfEnterdEstablishmentType().isGovernmental;
    this.loadingCompanyData();
    debugger
    this.dataOfEntityTypeObject = this.store.dataOfEntityTypeObject();
      // this.changeInputsInCaseNonGovermental();
      if(!this.isGovernmental){
this.patchInputsOfNonGovernmental();
      }
    this.patchOwnershipAndRegisterData();
    this.applyExhibitionCentersActivityRule();
  }

  //#region exhibition centers classification (MoC activity 823006)
  /**
   * Private venues whose commercial register lacks activity 823006 may not pick
   * منشأة دائمة → مراكز ومعارض ومؤتمرات. Governmental and temporary venues are not restricted.
   * Create flow: the flag comes from the verify-entity inquiry in the store.
   * Edit flow: there is no inquiry, so the saved unified number is checked again with MoC.
   * The backend repeats the check on submit either way.
   */
  applyExhibitionCentersActivityRule() {
    if (this.isEditMode) {
      this.loadExhibitionCentersActivityForEdit();
      return;
    }
    if (this.isGovernmental || !this.companyRegisteredList) return;
    this.enableExhibitionCentersActivityRule(!!this.companyRegisteredList.hasExhibitionCentersActivity);
  }

  get isEditMode(): boolean {
    return this.router.url.includes('/hosting-venues/edit/');
  }

  loadExhibitionCentersActivityForEdit() {
    const ownershipId = Number(this.form.get('fkOwnershipId')?.value);
    const unionNumber = this.form.get('unionNumber')?.value;
    if (ownershipId === OWNER_SHIP_OF_THE_ESTABLISHMENT_ENUM.GOVERNMENTAL || !unionNumber) return;

    this.companyInquiryService
      .getCompanyRegisterFromCommircialInstitute({
        unionNumber,
        entityTypeId: ENTITIES_ENUM.HOSTING_VENUE,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) =>
          this.enableExhibitionCentersActivityRule(
            !!res?.data?.linkedAccount?.company?.hasExhibitionCentersActivity
          ),
        // MoC unavailable / register no longer valid: leave the field open, submit re-checks it.
        error: () => {},
      });
  }

  enableExhibitionCentersActivityRule(hasActivity: boolean) {
    this.hasExhibitionCentersActivity = hasActivity;
    if (hasActivity) return;

    const categoryControl = this.getControl('fkCategoryId');
    categoryControl.addValidators(this.exhibitionCentersActivityValidator);
    categoryControl.updateValueAndValidity({ emitEvent: false });
    // The step form outlives this component, so drop the validator bound to this instance.
    this.destroyRef.onDestroy(() => {
      categoryControl.removeValidators(this.exhibitionCentersActivityValidator);
      categoryControl.updateValueAndValidity({ emitEvent: false });
    });

    this.getControl('fkTypeId')
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => categoryControl.updateValueAndValidity());

    // Edit mode may already hold مراكز ومعارض ومؤتمرات: show the message right away.
    if (categoryControl.invalid && categoryControl.value != null) categoryControl.markAsTouched();
  }

  exhibitionCentersActivityValidator: ValidatorFn = (control) => {
    if (this.hasExhibitionCentersActivity) return null;
    const isPermanent = Number(this.form?.get('fkTypeId')?.value) === HEAD_QUARTER_TYPE_ENUM.PERMANENT;
    const isExhibitionCenters =
      Number(control.value) === LOCATION_CATEGORY_VALUES_PERMENAT.CENTER_CONFERENCE;
    return isPermanent && isExhibitionCenters
      ? { [ValidationErrorKeyEnum.EXHIBITION_CENTERS_ACTIVITY_REQUIRED]: true }
      : null;
  };
  //#endregion

  loadingCompanyData() {
    this.companyRegisteredList = this.store.data();
    this.companyRegisteredList = this.companyRegisteredList?.linkedAccount?.company;
    console.log(this.companyRegisteredList);
  }
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
   getPropertyName(optionEn: string, optionAr: string) {
      return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
        ? optionEn
        : optionAr;
    }
  getEnumValuesByFkEnumMain = (fkEnumMain: number) => {
    return this.enumValueService.getEnumValuesByFkEnumMain(fkEnumMain);
  };
  getSubEnumValuesByFkEnumValue = (fkEnumValue: number) => {
    return this.enumValueService.getSubEnumValuesByFkEnumValue(fkEnumValue);
  };

  /**
   * Ownership picked in the verification step (fkOwnershipId), plus for private venues the
   * commercial-register values the inquiry returned: unified number, register source and the
   * register start / end dates. Existing values (edit mode) are kept.
   */
  patchOwnershipAndRegisterData() {
    const ownershipId = this.store.TypeOfEnterdEstablishmentType().ownershipId;
    if (ownershipId && !this.form.get('fkOwnershipId')?.value) {
      this.form.get('fkOwnershipId')?.patchValue(ownershipId);
    }
    if (this.isGovernmental) return;
    const company = this.companyRegisteredList;
    if (!company) return;
    const patchIfEmpty = (control: string, value: any) => {
      if (value != null && value !== '' && !this.form.get(control)?.value) {
        this.form.get(control)?.patchValue(value);
      }
    };
    patchIfEmpty('unionNumber', company.unionNumber);
    patchIfEmpty('sourceOfCommercialLicense', company.sourceCommercialName);
    patchIfEmpty('issueDate', company.startLicanceDate);
    patchIfEmpty('dueDate', company.annualConfirmationDate);
  }

  patchDataNotHaveInputs() {
    this.form.get('entityTypeId')?.patchValue(ENTITIES_ENUM.HOSTING_VENUE);
    // this.form
    //   .get('phone')
    //   ?.patchValue(this.localStorageService.get(LOCALSTORAGE_ENUM.PHONE_NUMBER));
  }


  //#region non governmental (خاص معاه سجل تجاري )

  changeInputsInCaseNonGovermental() {
    debugger;
    if (!this.isGovernmental) {
        setRequiredForControls([this.form.get('sourceOfCommercialLicense')], true);
    } else {
        setRequiredForControls([this.form.get('sourceOfCommercialLicense')], false);
      }
  }
  //#endregion

  //#region check if type hotels
  checkTypeAndCategory(): boolean {
    debugger;
    const typeId = this.form.get('fkTypeId')?.value;
    const categoryId = this.form.get('fkCategoryId')?.value;
    return typeId == 9 && categoryId == 37;
  }
  onChangeTypeAndCategory() {
    console.log(this.checkTypeAndCategory());
    // Show the classification error (e.g. missing activity 823006) as soon as it is picked.
    this.getControl('fkCategoryId').markAsTouched();

    if (this.checkTypeAndCategory()) {
      setRequiredForControls(
        [
          // this.form.get('touristLicenseDocId'),
          // this.form.get('touristLicenseNumber'),
          this.form.get('tourismDueDate'),
          this.form.get('totalRantedArea'),
          this.form.get('roomsCount'),
          this.form.get('starsCount'),
        ],
        true
      );
    } else {
      setRequiredForControls(
        [
          this.form.get('touristLicenseDocId'),
          this.form.get('touristLicenseNumber'),
          this.form.get('tourismDueDate'),
          this.form.get('totalRantedArea'),
          this.form.get('roomsCount'),
          this.form.get('starsCount'),
        ],
        false
      );
    }
  }
  callTourisimInCaseChangeTypeAndCategory() {
    if (this.checkTypeAndCategory()) {
      this.hostingVenuesService
        .getTourismLicense(this.form.get('touristLicenseNumber')?.value)
        .subscribe({
          next: (res) => {
            this.licenseData = res;
          },
          error: (err) => {},
        });
    }
  }

   patchInputsOfNonGovernmental() {
    this.form.get('nameAr')?.patchValue(this.companyRegisteredList?.nameAr);
    this.form.get('nameEn')?.patchValue(this.companyRegisteredList?.name);


    this.form
      .get('commercialActivityType')
      ?.patchValue(this.companyRegisteredList?.activityCommercialType);
    this.form.get('ceoNameAr')?.patchValue(this.companyRegisteredList?.ownerName);
    this.form.get('ssn')?.patchValue(this.companyRegisteredList?.ssn);
    // this.form.get('promotionalName')?.patchValue(this.companyRegisteredList?.publicName);
  }
  //#endregion
  async beforeNext(): Promise<boolean> {
    this.patchDataNotHaveInputs();
    return true;
  }
}
