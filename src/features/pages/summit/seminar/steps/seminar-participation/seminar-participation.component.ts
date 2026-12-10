import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { Component, inject, OnInit } from '@angular/core';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { FileUploadComponent, FileUploadItem, FileUploadResponse } from '@shared/file-upload';
import {
  handleAddValidationRequiredToggle,
  markTouchedAndCheckValid,
  setRequiredForControls,
} from '@core/utils/general-helper';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import {
  minArrayLengthValidator,
  requiredNoWhitespaceValidator,
} from '@shared/validators/custom-validators';

interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups';

@Component({
  selector: 'app-seminar-participation',
  standalone: true,
  imports: [
    InputNumberModule,
    InputText,
    TableModule,
    Select,
    MultiSelectModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    ValidationMessagesComponent,
    FileUploadComponent,
  ],
  templateUrl: './seminar-participation.component.html',
})
export class SeminarParticipationComponent implements OnInit, FormWizardStepComponent {
  value1: number = 50;
  attendance: any[] = [];
  selectedTargetGroups: string[] = [];
  subscription: Subscription[] = [];
  targetGroupOptions: any[] = [];

  selectionConfig: Record<SelectionConfigKeys, SelectionConfig> = {
    targetGroups: {
      formControlName: 'summitTargetEntities',
      selectedValues: this.selectedTargetGroups,
      options: this.targetGroupOptions,
    },
  };
  otherObj = {
    id: 'other',
    lookupAr: 'أخرى',
    lookupEn: 'other',
    value: 'other',
  };


  //#region sponsors
  summitSponsors: any[] = [];
  sponsorNameControl = new FormControl<string>('', requiredNoWhitespaceValidator());
  sponsorshipCategoryControl = new FormControl<string>('', requiredNoWhitespaceValidator());
  hasEventSponsors: boolean = true;
  //#endregion


  selected!: string;
  selectedMediaCoverage: string[] = [];
  form!: FormGroup;
  stepper!: StepperApi;

  //#region Dependencies
  dialog = inject(MatDialog);
  activatedRoute = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  //#endregion
  ngOnInit() {
    this.loadMediaCoverage();
    // A new request starts with null here and the toggle helper below ignores non-arrays, which
    // left the hidden "other" field required and the visible multiselect optional (no error shown).
    const targetEntities = this.form.get('summitTargetEntities');
    if (!Array.isArray(targetEntities?.value)) {
      targetEntities?.setValue([], { emitEvent: false });
    }
    this.loadCheckBoxesWhichChecked();
    this.subscription.push(
      handleAddValidationRequiredToggle(
        this.form,
        'summitTargetEntities',
        'otherTargetEntity',
        'other'
      )
    );
    this.changeHasEventSponsors();
    this.loadTargetEntities();
    this.loadSponsers();
    this.flagEntryFieldsOfInvalidLists();
  }
  // After a failed Send the stepper marks the empty list touched; show the entry fields' errors too.
  flagEntryFieldsOfInvalidLists() {
    const sponsors = this.form.get('summitSponsors');
    if (sponsors?.touched && sponsors.invalid) {
      markTouchedAndCheckValid([this.sponsorNameControl, this.sponsorshipCategoryControl]);
    }
  }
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
  
  isCurrentLangEnglish() {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
  //#region getting data

  loadMediaCoverage() {
    if (this.targetGroupOptions.length) {
      return;
    }
    this.targetGroupOptions = [...(this.activatedRoute.snapshot.data['list']?.participatingEntities || [])];
    this.targetGroupOptions.push(this.otherObj);
    this.selectionConfig = {
      targetGroups: {
        formControlName: 'summitTargetEntities',
        selectedValues: this.selectedTargetGroups,
        options: this.targetGroupOptions,
      },
    };
  }
  loadCheckBoxesWhichChecked() {
    if (this.form.get('summitTargetEntities')?.value) {
      this.selectionConfig.targetGroups.selectedValues =
        this.form.get('summitTargetEntities')?.value;
    }
  }
  loadTargetEntities() {
    if (this.form.get('summitTargetEntities')?.value) {
      this.selectionConfig.targetGroups.selectedValues =
        this.form.get('summitTargetEntities')?.value;
    }
  }

  //#endregion


  //#region handle Consumptive Sponsors
  changeHasEventSponsors() {
    this.hasEventSponsors = this.form.get('hasEventSponsors')?.value as boolean;
    const sponsorsControl = this.form.get('summitSponsors');
    if (this.hasEventSponsors === false) {
      this.summitSponsors = [];
      this.sponsorNameControl.reset('');
      this.sponsorshipCategoryControl.reset('');
      this.form.patchValue({ summitSponsors: this.summitSponsors });
      sponsorsControl?.clearValidators();
    } else {
      sponsorsControl?.setValidators([
        minArrayLengthValidator(ValidationErrorKeyEnum.MIN_SPONSORS_REQUIRED),
      ]);
    }
    sponsorsControl?.updateValueAndValidity();
  }
  addSponsor() {
    if (!markTouchedAndCheckValid([this.sponsorNameControl, this.sponsorshipCategoryControl])) {
      return;
    }
    const newSponsor = {
      sponsorName: this.sponsorNameControl.value!.trim(),
      sponsorshipCategory: this.sponsorshipCategoryControl.value!.trim(),
    };
    this.summitSponsors.push(newSponsor);
    this.form.patchValue({ summitSponsors: this.summitSponsors });
    this.sponsorNameControl.reset('');
    this.sponsorshipCategoryControl.reset('');
  }

  deleteSponsor(index: number) {
    this.summitSponsors.splice(index, 1);
    this.form.patchValue({ summitSponsors: this.summitSponsors });
  }

  loadSponsers() {
    if (this.form.get('summitSponsors')?.value) {
      this.summitSponsors = this.form.get('summitSponsors')?.value;
    }
  }
  //#endregion


  //#region media coverage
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
    // re-emit so handleAddValidationRequiredToggle clears/disables otherTargetEntity
    if ((item as any)?.id === 'other') {
      this.form.get(config.formControlName)?.updateValueAndValidity();
    }
  }
  //#endregion



  async beforeNext(): Promise<boolean> {
    this.stepper
      .formOf('event-details')
      ?.get('fkServiceId')
      ?.setValue(SERVICES_ENUM.SEMINAR);
    if (this.form.get('summitSponsors')?.invalid) {
      this.form.get('summitSponsors')?.markAsTouched();
      return false;
    }
    return true;
  }
  //#endregion

  //#region modal dialogs
  openAlertModal(messageKey: string): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'VALIDATION.CANNOT_COMPLETE_REQUEST',
        message: messageKey,
      },
    });
  }
}
