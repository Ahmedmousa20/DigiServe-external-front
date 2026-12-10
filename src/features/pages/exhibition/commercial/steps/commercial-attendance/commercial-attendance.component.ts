import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule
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
  setRequiredForControls,
  toggleRequiredValidationByFlag,
} from '@core/utils/general-helper';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';

interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups' | 'payment';
@Component({
  selector: 'app-commercial-attendance',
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
  templateUrl: './commercial-attendance.component.html',
  styleUrl: './commercial-attendance.component.scss',
})
export class CommercialAttendanceComponent implements OnInit, FormWizardStepComponent {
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
  // this configration for multiselect to payment section and targetGroug becouse tow section handled
  // handled in same way
  selectionConfig: Record<SelectionConfigKeys, SelectionConfig> = {
    targetGroups: {
      formControlName: 'commercialTargetGroups',
      selectedValues: this.selectedTargetGroups,
      options: this.targetGroupOptions,
    },
    payment: {
      formControlName: 'informativePaymentMethods',
      selectedValues: this.selectedPaymentList,
      options: this.paymentOptions,
    },
  };
  otherObj = {
    id: 'other',
    lookupAr: 'اخري',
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
      handleAddValidationRequiredToggle(this.form, 'commercialTargetGroups', 'groupName', 'other')
    );
    this.assignDataOfLookUpToVariables();
    this.loadCheckBoxesWhichChecked();
    this.handleRadioChangeOnInit();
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
        formControlName: 'commercialTargetGroups',
        selectedValues: this.selectedTargetGroups,
        options: this.targetGroupOptions,
      },
      payment: {
        formControlName: 'informativePaymentMethods',
        selectedValues: this.selectedPaymentList,
        options: this.paymentOptions,
      },
    };
  }
  loadCheckBoxesWhichChecked() {
    if (this.form.get('commercialTargetGroups')?.value) {
      this.selectionConfig.targetGroups.selectedValues =
        this.form.get('commercialTargetGroups')?.value;
    }
    if (this.form.get('informativePaymentMethods')?.value) {
      this.selectionConfig.payment.selectedValues = this.form.get(
        'informativePaymentMethods'
      )?.value;
    }
  }
  handleRadioChangeOnInit() {
    if (this.form.get('hasFees')?.value) {
      this.isHasPayment = true;
  setRequiredForControls([this.form.get('paymentValue')],true)
    }
    if (this.form.get('hasFees')?.value == false) {
      this.isHasPayment = false
      this.getControl('paymentValue').setValue(null);
      setRequiredForControls([this.form.get('paymentValue')],false)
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
  }
  //---------------------------------------------------------
  // handling payment section
  onRadioPaymentChange(e: any) {
    console.log(e.target.value);
    const selectedValue = this.getControl('hasFees').value as boolean;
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
    async beforeNext(): Promise<boolean> {
      if(this.handleLocalMenAndWomenAndInternational() == false){
        return false;
      }
     return true;
   }
}
