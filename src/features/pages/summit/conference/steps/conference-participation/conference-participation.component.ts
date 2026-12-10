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
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import {
  handleAddValidationRequiredToggle,
  markTouchedAndCheckValid,
  setRequiredForControls,
  toggleRequiredValidationByFlag,
} from '@core/utils/general-helper';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { FileUploadComponent, FileUploadItem, FileUploadResponse } from '@shared/file-upload';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import {
  minArrayLengthValidator,
  requiredNoWhitespaceValidator,
} from '@shared/validators/custom-validators';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { bindExhibitionAreaBelowEventArea } from '@shared/validators/domain/forms';
interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups';

@Component({
  selector: 'app-conference-participation',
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
    AttachmentOneFilePreviewComponent,
  ],
  templateUrl: './conference-participation.component.html',
  styleUrl: './conference-participation.component.scss',
})
export class ConferenceParticipationComponent implements OnInit, FormWizardStepComponent {
  value1: number = 50;
  attendance: any[] = [];
  selectedTargetGroups: string[] = [];
  subscription: Subscription[] = [];
  targetGroupOptions: any[] = [];
  accompanyingExhibitionValue: boolean = true;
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
  //#region product types
  productType = '';
  participationValue: number | null = null;

  //#endregion

  //#region sponsors
  summitSponsors: any[] = [];
  sponsorNameControl = new FormControl<string>('', requiredNoWhitespaceValidator());
  sponsorshipCategoryControl = new FormControl<string>('', requiredNoWhitespaceValidator());
  hasEventSponsors: boolean = true;
  //#endregion

  //#region event details
  eventNameControl = new FormControl<string>('', requiredNoWhitespaceValidator());
  eventDescriptionControl = new FormControl<string>('', requiredNoWhitespaceValidator());
  docId = '';
  docName = '';
  summitSideEvent: any[] = [];

  //#endregion
  isEventOrWorkShopExist: boolean = true;
  hasAccompanyingEvents: boolean = true;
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
    this.loadSideEvents();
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
    this.changeHasAccompanyingEvents();
    this.loadTargetEntities();
    this.loadSponsers();
    this.handleAccompanyingExhibition();
    this.changeHasEventSponsors();
    this.bindExhibitionAreaValidation();
    this.flagEntryFieldsOfInvalidLists();
  }
  // After a failed Send the stepper marks the empty lists touched; show the entry fields' errors too.
  flagEntryFieldsOfInvalidLists() {
    const sponsors = this.form.get('summitSponsors');
    if (sponsors?.touched && sponsors.invalid) {
      markTouchedAndCheckValid([this.sponsorNameControl, this.sponsorshipCategoryControl]);
    }
    const sideEvents = this.form.get('summitSideEvent');
    if (sideEvents?.touched && sideEvents.invalid) {
      markTouchedAndCheckValid([this.eventNameControl, this.eventDescriptionControl]);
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

  //#region getting data
  loadSideEvents() {
    if (this.form.get('summitSideEvent')?.value) {
      this.summitSideEvent = this.form.get('summitSideEvent')?.value;
    }
  }
  loadMediaCoverage() {
    if (this.targetGroupOptions.length) {
      return;
    }
    this.targetGroupOptions = [
      ...(this.activatedRoute.snapshot.data['list']?.participatingEntities || []),
    ];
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

  //#region handle Has Accompanying Exhibition
  handleAccompanyingExhibition() {
    this.accompanyingExhibitionValue = this.getControl('hasAccompanyingExhibition')
      .value as boolean;
    if (this.accompanyingExhibitionValue === false) {
      this.form.patchValue({
        localParticipantsCount: null,
        internationalParticipantsCount: null,
        amountOfRentedSpaceForParticipants: null,
      });
    }
    toggleRequiredValidationByFlag(
      [
        this.form.get('localParticipantsCount'),
        this.form.get('internationalParticipantsCount'),
        this.form.get('amountOfRentedSpaceForParticipants'),
      ],
      [],
      this.accompanyingExhibitionValue
    );
  }
  // the accompanying exhibition's rented area must be less than the event's rented area (venue step);
  // shown under the field, and on submit the stepper sends the user back to this step
  bindExhibitionAreaValidation() {
    bindExhibitionAreaBelowEventArea(
      this.form.get('amountOfRentedSpaceForParticipants'),
      () => this.stepper?.valueOf<any>('event-location')?.amountOfRentedSpace
    );
  }

  //#region handle Forum Sponsors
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

  //#region handle EventOrWorkShopExist
  // handleChangeEventOrWorkShopExist() {
  //   this.isEventOrWorkShopExist = this.form.get('hasAssociatedLecturesOrWorkshops')
  //     ?.value as boolean;
  //   setRequiredForControls(
  //     [this.form.get('speakersCount'), this.form.get('exhibitionAssociatedLecturesAndWorkshops')],
  //     this.isEventOrWorkShopExist
  //   );
  // }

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

  //#region has Accompanying Events الفعاليه المصاحبة
  changeHasAccompanyingEvents() {
    this.hasAccompanyingEvents = this.form.get('hasAccompanyingEvents')?.value as boolean;
    const sideEventControl = this.form.get('summitSideEvent');
    if (this.hasAccompanyingEvents === false) {
      this.summitSideEvent = [];
      this.eventNameControl.reset('');
      this.eventDescriptionControl.reset('');
      this.docName = '';
      this.docId = '';
      this.form.patchValue({ summitSideEvent: this.summitSideEvent });
      sideEventControl?.clearValidators();
    } else {
      sideEventControl?.setValidators([
        minArrayLengthValidator(ValidationErrorKeyEnum.MIN_CO_EVENTS_REQUIRED),
      ]);
    }
    sideEventControl?.updateValueAndValidity();
  }
  addSideEvent() {
    if (!markTouchedAndCheckValid([this.eventNameControl, this.eventDescriptionControl])) {
      return;
    }
    const newEvent = {
      name: this.eventNameControl.value!.trim(),
      docName: this.docName,
      docId: this.docId,
      description: this.eventDescriptionControl.value!.trim(),
    };
    this.summitSideEvent.push(newEvent);
    this.form.patchValue({
      summitSideEvent: this.summitSideEvent,
    });
    this.eventNameControl.reset('');
    this.eventDescriptionControl.reset('');
    this.docName = '';
    this.docId = '';
  }
  deleteSideEvent(index: number) {
    this.summitSideEvent.splice(index, 1);

    this.form.patchValue({
      summitSideEvent: this.summitSideEvent,
    });
  }
  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    this.docName = event.file.name;
    this.docId = event.file.attachmentId || '';
  }

  //#endregion
  async beforeNext(): Promise<boolean> {
    this.stepper
      .formOf('event-details')
      ?.get('fkServiceId')
      ?.setValue(SERVICE_TYPE_ENUM.CONFERENCE);
    if (this.form.get('summitSideEvent')?.invalid) {
      this.form.get('summitSideEvent')?.markAsTouched();
      return false;
    }
    //#endregion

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
