import { config } from './../../../../../../core/app-configs/app.config.server';
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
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
import { FormWizardStepComponent, GuardResult, StepperApi } from '@shared/components/stepper';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import {
  handleAddValidationRequiredToggle,
  markFormGroupTouched,
} from '@core/utils/general-helper';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';

interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups' | 'payment';
@Component({
  selector: 'app-consumptive-attendance',
  imports: [ CommonModule,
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
    RequiredMarkerDirective,],
  templateUrl: './consumptive-attendance.component.html',
  styleUrl: './consumptive-attendance.component.scss',
})
export class ConsumptiveAttendanceComponent implements FormWizardStepComponent {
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
  consumptiveAttendanceType: any[] = [];
selectedConsumptiveAttendanceType: any[] = [];
  // this configration for multiselect to payment section and targetGroug becouse tow section handled
  // handled in same way
  selectionConfig: Record<SelectionConfigKeys, SelectionConfig> = {
    targetGroups: {
      formControlName: 'consumptiveTargetGroups',
      selectedValues: this.selectedTargetGroups,
      options: this.targetGroupOptions,
    },
    payment: {
      formControlName: 'consumptivePaymentMethods',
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
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;

  //#endregion

  ngOnInit() {
    this.subscription.push(
      handleAddValidationRequiredToggle(this.form, 'consumptiveTargetGroups', 'groupName', 'other')
    );
    this.subscription.push(
      handleAddValidationRequiredToggle(
        this.form,
        'consumptivePaymentMethods',
        'otherPaymentMethod',
        'other'
      )
    );

    this.assignDataOfLookUpToVariables();
    this.loadCheckBoxesWhichChecked();
    this.handleRadioChangeOnInit();
     this.languageService.languageChanged$.subscribe(() => {
      this.rebuildTargetGroupLabelsToTranslate();
      this.rebuildPaymentLabelsToTranslate();
    })
    this.onRadioPaymentChange();
    this.loadConsumptiveAttendanceType();
  }
loadConsumptiveAttendanceType() {
  this.consumptiveAttendanceType = [
    ...(this.activatedRoute.snapshot.data['list']?.consumptiveAttendanceType || []),
  ];
  if (this.form.get('consumptiveAttendanceType')?.value) {
    this.selectedConsumptiveAttendanceType = this.form.get('consumptiveAttendanceType')?.value;
  }
}
  onChangeConsumptiveAttendanceType(event: any) {
  this.selectedConsumptiveAttendanceType = event.value;
  this.form
    .get('consumptiveAttendanceType')
    ?.setValue(this.selectedConsumptiveAttendanceType, { emitEvent: false });
}
removeConsumptiveAttendanceType(item: any) {
  const updated = this.form.value.consumptiveAttendanceType.filter(
    (x: any) => x.id !== item.id
  );
  this.selectedConsumptiveAttendanceType = updated;
  this.form.get('consumptiveAttendanceType')?.setValue(updated, { emitEvent: false });
}

  //#region subscribe transaltion of select items in dropdown
  private rebuildTargetGroupLabelsToTranslate() {
    const lang = this.languageService.getCurrentLanguage();
    this.selectionConfig.targetGroups.options = (this.selectionConfig.targetGroups.options ?? []).map((x) => ({
      ...x,
      label: lang === 'ar' ? x.lookupAr : x.lookupEn,
    }));
    const ctrl = this.form.get('consumptiveTargetGroups');
    ctrl?.setValue([...(ctrl.value ?? [])]);
  }
  private rebuildPaymentLabelsToTranslate() {
    const lang = this.languageService.getCurrentLanguage();
    this.selectionConfig.payment.options = (this.selectionConfig.payment.options ?? []).map((x) => ({
      ...x,
      label: lang === 'ar' ? x.lookupAr : x.lookupEn,
    }));
    const ctrl = this.form.get('consumptivePaymentMethods');
    ctrl?.setValue([...(ctrl.value ?? [])]);
  }
  //#endregion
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
        formControlName: 'consumptiveTargetGroups',
        selectedValues: this.selectedTargetGroups,
        options: this.targetGroupOptions,
      },
      payment: {
        formControlName: 'consumptivePaymentMethods',
        selectedValues: this.selectedPaymentList,
        options: this.paymentOptions,
      },
    };
  }
  loadCheckBoxesWhichChecked() {
    if (this.form.get('consumptiveTargetGroups')?.value) {
      this.selectionConfig.targetGroups.selectedValues =
        this.form.get('consumptiveTargetGroups')?.value;
    }
    if (this.form.get('consumptivePaymentMethods')?.value) {
      this.selectionConfig.payment.selectedValues = this.form.get(
        'consumptivePaymentMethods'
      )?.value;
    }
  }
  handleRadioChangeOnInit() {
    if (this.form.get('hasFees')?.value) {
      // this.form.get('hasFees')?.patchValue(true, { emitEvent: false });
      this.isHasPayment = true;
    }
    if (this.form.get('hasFees')?.value == false) {
      this.isHasPayment = false;
      this.getControl('paymentValue').clearValidators();
      this.getControl('consumptivePaymentMethods').clearValidators();
      this.getControl('otherPaymentMethod').clearValidators();
      this.getControl('paymentValue').setValue(null);
      this.getControl('consumptivePaymentMethods').setValue(null);
      this.getControl('otherPaymentMethod').setValue(null);
      this.selectionConfig.payment.selectedValues = [];
      this.getControl('paymentValue').updateValueAndValidity({ emitEvent: false });
      this.getControl('consumptivePaymentMethods').updateValueAndValidity({ emitEvent: false });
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
  onRadioPaymentChange() {
    const selectedValue = this.getControl('hasFees').value as boolean;
    if (selectedValue == true) {
      this.isHasPayment = true;
      this.getControl('paymentValue').setValidators([Validators.required]);
      this.getControl('consumptivePaymentMethods').setValidators([Validators.required]);
    } else {
      this.isHasPayment = false;
      this.getControl('paymentValue').clearValidators();
      this.getControl('consumptivePaymentMethods').clearValidators();
      this.getControl('otherPaymentMethod').clearValidators();
      this.getControl('paymentValue').setValue(null);
      this.getControl('consumptivePaymentMethods').setValue(null);
      this.getControl('otherPaymentMethod').setValue(null);
      this.selectionConfig.payment.selectedValues = [];
    }
    this.getControl('paymentValue').updateValueAndValidity({ emitEvent: false });
    this.getControl('consumptivePaymentMethods').updateValueAndValidity({ emitEvent: false });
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
  //#endregion
  ngOnDestroy() {
    this.subscription.forEach((s) => s?.unsubscribe());
  }
}
