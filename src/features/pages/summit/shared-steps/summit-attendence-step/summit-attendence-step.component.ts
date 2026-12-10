import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TranslateModule } from '@ngx-translate/core';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import {
  handleAddValidationRequiredToggle,
  toggleRequiredValidationByFlag,
} from '@core/utils/general-helper';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';

interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups' | 'payment';
@Component({
  selector: 'app-attendance',
  imports: [
    CommonModule,
    FormsModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    MultiSelectModule,
    TableModule,
    InputNumberModule,
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './summit-attendence-step.component.html',
  styleUrl: './summit-attendence-step.scss',
})
export class SummitAttendanceComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  model: Informative = new Informative();
  value1: number = 50;
  stepper!: StepperApi;
  selected!: string;
  selectedMediaCoverage: string[] = [];
  attendance: any[] = [];
  selectedTargetGroups: string[] = [];
  subscription: Subscription[] = [];

  targetGroupOptions: any[] = [];
  isHasPayment: boolean = true;
  paymentOptions: any[] = [];
  selectedPaymentList: string[] = [];
  disableOther: boolean = false;
  systemSettingDays = 90;
  isLocalEvent: boolean = true;
  // this configration for multiselect to payment section and targetGroug becouse tow section handled
  // handled in same way
  selectionConfig: Record<SelectionConfigKeys, SelectionConfig> = {
    targetGroups: {
      formControlName: 'summitTargetGroups',
      selectedValues: this.selectedTargetGroups,
      options: this.targetGroupOptions,
    },
    payment: {
      formControlName: 'summitPaymentMethods',
      selectedValues: this.selectedPaymentList,
      options: this.paymentOptions,
    },
  };
  otherObj = {
    id: 'other',
    lookupAr: 'أخرى',
    lookupEn: 'other',
    value: 'other',
  };
  //#endregion

  //#region injection
  private fb = inject(FormBuilder);
  activatedRoute = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  private dialog = inject(MatDialog);

  //#endregion

  ngOnInit() {
    console.log(this.form.value);
    this.subscription.push(
      handleAddValidationRequiredToggle(this.form, 'summitTargetGroups', 'groupName', 'other')
    );
    this.assignDataOfLookUpToVariables();
    this.loadCheckBoxesWhichChecked();
    this.handleRadioChangeOnInit();
    this.onRadioPaymentChange()
    this.calculateTotals();
  }
  //  function to calculate totals of local and international attendees(readonly )
  private calculateTotals() {
  this.form.valueChanges.subscribe((values) => {
    const localTotal =
      (values.localMenAttendeesNumber || 0) +
      (values.localWomenAttendeesNumber || 0);

    const internationalTotal =
      (values.internationalMenAttendeesNumber || 0) +
      (values.internationalWomenAttendeesNumber || 0);

    this.form.patchValue(
      {
        localAttendeesNumber: localTotal,
        internationalAttendeesNumber: internationalTotal,
      },
      { emitEvent: false }
    );
  });
}

  //#region  loading data
  assignDataOfLookUpToVariables() {
    if (this.targetGroupOptions.length || this.paymentOptions.length) {
      return;
    }
    this.targetGroupOptions = [...(this.activatedRoute.snapshot.data['list']?.targetGroup || [])];
    this.paymentOptions = [...(this.activatedRoute.snapshot.data['list']?.payment || [])];
    this.targetGroupOptions.push(this.otherObj);
    this.paymentOptions.push(this.otherObj);
    this.selectionConfig = {
      targetGroups: {
        formControlName: 'summitTargetGroups',
        selectedValues: this.selectedTargetGroups,
        options: this.targetGroupOptions,
      },
      payment: {
        formControlName: 'summitPaymentMethods',
        selectedValues: this.selectedPaymentList,
        options: this.paymentOptions,
      },
    };
  }
  loadCheckBoxesWhichChecked() {
    if (this.form.get('summitTargetGroups')?.value) {
      this.selectionConfig.targetGroups.selectedValues = this.form.get('summitTargetGroups')?.value;
    }
    if (this.form.get('summitPaymentMethods')?.value) {
      this.selectionConfig.payment.selectedValues = this.form.get('summitPaymentMethods')?.value;
    }
  }
  handleRadioChangeOnInit() {
    if (this.form.get('hasFees')?.value) {
      this.isHasPayment = true;
    }
    if (this.form.get('hasFees')?.value == false) {
      this.isHasPayment = false;
      this.getControl('paymentValue').setValue(null);
      this.form.updateValueAndValidity({ emitEvent: false });
    }
  }
  //#endregion

  //#region form handling
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  getPropertyName(optionEn: string, optionAr: string) {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
      ? optionEn
      : optionAr;
  }

  getCurrentLang() {
    return this.languageService.getCurrentLanguage();
  }
  isCurrentLangEnglish(): boolean {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
  isOptionDisabled(option: any): boolean {
    return option.value == 'other';
  }

  onSelectionChangeGeneric(
    selectedOptions: any[],
    config: SelectionConfig,
    shapeOfProperty: string
  ) {
    config.selectedValues = selectedOptions;
    const hasAnyOtherValue = selectedOptions.some((opt) => opt.id !== 'other');
    config.options = config.options.map((opt) =>
      opt.id == 'other' ? { ...opt, disabled: hasAnyOtherValue } : opt
    );
    if (hasAnyOtherValue && selectedOptions.some((opt) => opt.id === 'other')) {
      const filtered = selectedOptions.filter((opt) => opt.id !== 'other');
      this.form.get(config.formControlName)?.setValue(filtered, { emitEvent: false });
      config.selectedValues = filtered;
    } else {
      this.form.get(config.formControlName)?.setValue(selectedOptions, { emitEvent: false });
    }
    console.log(this.form.value);
  }
  checkIfOtherSelected(config: SelectionConfig): boolean {
    return config.selectedValues.some((opt) => opt.id === 'other');
  }
  deleteSelectedItem(item: string, config: SelectionConfig) {
    config.selectedValues = config.selectedValues.filter((x) => x !== item);
    const currentValues: string[] = this.form.get(config.formControlName)?.value || [];
    const updatedValues = currentValues.filter((x) => x !== item);
    this.form.get(config.formControlName)?.setValue(updatedValues, { emitEvent: false });
    // re-emit so handleAddValidationRequiredToggle clears/disables groupName
    if ((item as any)?.id === 'other') {
      this.form.get(config.formControlName)?.updateValueAndValidity();
    }
  }
  //---------------------------------------------------------
  // handling payment section
  onRadioPaymentChange() {
    const selectedValue = this.getControl('hasFees').value as boolean;
    if (selectedValue === false) {
      this.form.patchValue({ paymentValue: null });
    }
    toggleRequiredValidationByFlag([this.form.get('paymentValue')], [], selectedValue);
    if (selectedValue == true) {
      this.isHasPayment = true;
    } else {
      this.isHasPayment = false;
    }
    this.form.get('paymentValue')?.updateValueAndValidity({ emitEvent: false });
  }
  // handling Attendence number section
  handleNumbersOfAttendence() {
    const localAttendeesNumberControl = this.form.get('localAttendeesNumber')!;
    const internationalAttendeesNumberControl = this.form.get('internationalAttendeesNumber')!;
    const resultSum = localAttendeesNumberControl.value + internationalAttendeesNumberControl.value;
    if (resultSum > 100) {
      // here handle popup logic in figma
    }
  }
    // handle local men and women and international of both olso not exedd local att and international att
  handleLocalMenAndWomenAndInternational() {
    const localResultSum = this.form.get('localMenAttendeesNumber')?.value + this.form.get('localWomenAttendeesNumber')?.value;
    const internationalResultSum = this.form.get('internationalMenAttendeesNumber')?.value + this.form.get('internationalWomenAttendeesNumber')?.value;
   // LOCAL VALIDATION
   debugger
    if (localResultSum !== this.form.get('localAttendeesNumber')?.value) {
       this.dialog.open(GenericModalAlertComponent, {
             width: '400px',
             data: {
               title: 'INFORMATIVE.SORRY',
               message: 'COMMERCIAL.TOTAL_LOCAL_MEN_MUST_NOT_EXCEED_LOCA_ATTENDENCE',
             },
           });
           return false;
    }
    // INTERNATIONAL VALIDATION
    if (internationalResultSum !== this.form.get('internationalAttendeesNumber')?.value) {
       this.dialog.open(GenericModalAlertComponent, {
             width: '400px',
             data: {
               title: 'INFORMATIVE.SORRY',
               message: 'COMMERCIAL.TOTAL_INTERNATIONAL_MEN_MUST_NOT_EXCEED_INTL_ATTENDENCE',
             },
           });
           return false;
    }
    return true;
  }
  //#endregion
  ngOnDestroy() {
    this.subscription.forEach((s) => s?.unsubscribe());
  }

  calcoulateTypeOfEventAccordingAttendence(): void {
    const localAttendeesNumber = this.form.get('localAttendeesNumber')?.value || 0;
    const internationalAttendeesNumber = this.form.get('internationalAttendeesNumber')?.value || 0;
    const totalAttendeesNumber = localAttendeesNumber + internationalAttendeesNumber;

    if (totalAttendeesNumber == 0) {
      return;
    }

    const internationalPercentage = (internationalAttendeesNumber / totalAttendeesNumber) * 100;

    if (internationalPercentage >= 15) {
      this.form.get('isLocalEvent')?.patchValue(false);
    } else {
      this.form.get('isLocalEvent')?.patchValue(true);
    }
  }
  async beforeNext(): Promise<boolean> {
    this.calcoulateTypeOfEventAccordingAttendence();
      if(this.handleLocalMenAndWomenAndInternational() == false){
        return false;
      }
    return true;
  }
}
