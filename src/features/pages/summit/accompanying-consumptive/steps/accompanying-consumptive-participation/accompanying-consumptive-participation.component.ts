import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { Component, inject, OnInit } from '@angular/core';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidatorFn } from '@angular/forms';
import { minListLength } from '@shared/validators/min-list-length.validator';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { TranslateModule } from '@ngx-translate/core';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { bindExhibitionAreaBelowEventArea } from '@shared/validators/domain/forms';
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
import { LookupModel } from '@shared/models/features/lookups/lookup';
import {
  minArrayLengthValidator,
  requiredNoWhitespaceValidator,
} from '@shared/validators/custom-validators';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups';

@Component({
  selector: 'app-consumptive-request-details',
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
  templateUrl: './accompanying-consumptive-participation.component.html',
  styleUrl: './accompanying-consumptive-participation.component.scss',
})
export class AccompanyingConsumptiveParticipationComponent
  implements OnInit, FormWizardStepComponent
{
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
  //#region product types
  productType = '';
  participationValue: number | null = null;
  summitProduct: any[] = [];
  //#endregion

  //#region product types
  /**
   * The product dropdown. Kept out of the step form so that picking (and leaving) it never touches
   * `selectedProductType`: its "selected but not added" error must only show after a submit attempt.
   */
  readonly productPicker = new FormControl<number | string | null>(null);
  productTypeOptions: any;
  productTypeFromResolver: LookupModel[] = [];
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
  hasSponsorsAndParticipantsExhibition: boolean = true;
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
    this.setupProductEntry();
    this.bindProductPicker();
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
    this.assignDataOfLookUpToVariables();
    this.changeHasAccompanyingEvents();
    this.changeHasEventSponsors();
    this.loadTargetEntities();
    this.loadSponsers();
    this.changeHasSponsorsAndParticipantsExhibition();
    this.assignDataOfLookUpToVariables();
    this.loadProductTypesLookupFromResolver();
    this.bindExhibitionAreaValidation();
    this.addProductsRule();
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

  private static readonly productsRule = minListLength(1, undefined, 'otherProduct');
  private addProductsRule() {
    const products = this.form.get('accompanyingConsumptiveProducts');
    if (!products) return;
    products.addValidators(AccompanyingConsumptiveParticipationComponent.productsRule);
    products.updateValueAndValidity({ emitEvent: false });
    const otherProduct = this.form.get('otherProduct');
    if (otherProduct) {
      this.subscription.push(
        otherProduct.valueChanges.subscribe(() => products.updateValueAndValidity())
      );
    }
  }

  // The product select has its own control, apart from the list of added products: sharing one
  // control let a selection overwrite the list. It is part of the step form so a product that
  // was selected but not added blocks the submission with a message under the products section
  // (the interceptor drops it from the payload). The dropdown is bound to `productPicker`, which
  // mirrors its value here, so this control is only touched by a submit attempt or "Add".
  private static readonly pendingProductRule: ValidatorFn = (control) =>
    control.value !== null &&
    control.value !== undefined &&
    control.value !== ''
      ? { pendingProduct: true }
      : null;
  private setupProductEntry() {
    if (this.form.get('selectedProductType')) return;
    this.form.addControl(
      'selectedProductType',
      new FormControl(
        null,
        AccompanyingConsumptiveParticipationComponent.pendingProductRule
      ),
      { emitEvent: false }
    );
    this.form.addControl(
      'otherProductEntry',
      new FormControl<string | null>(
        { value: null, disabled: true },
        requiredNoWhitespaceValidator()
      ),
      { emitEvent: false }
    );
  }
  private bindProductPicker() {
    const selected = this.getControl('selectedProductType');
    this.productPicker.setValue(selected.value, { emitEvent: false });
    this.productPicker.valueChanges.subscribe((value) => selected.setValue(value));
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
  loadSideEvents() {
    if (this.form.get('summitSideEvent')?.value) {
      this.summitSideEvent = this.form.get('summitSideEvent')?.value;
    }
  }
  loadMediaCoverage() {
    debugger;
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

  //#region handle product types
  // THIS TO MAP NAME AR AND EN (JUST FOR THIS USE)
  loadProductTypesLookupFromResolver() {
    this.productTypeFromResolver = [
      ...(this.activatedRoute.snapshot.data['list']?.productTypes || []),
    ];
  }
  getProductName(fkProductType: number | string): string {
    const entity = this.productTypeFromResolver.find((e) => e.id === fkProductType);
    return entity ? this.getPropertyName(entity.lookupEn, entity.lookupAr) : '';
  }

  assignDataOfLookUpToVariables() {
    this.productTypeOptions = [...(this.activatedRoute.snapshot.data['list']?.productTypes || [])];
    this.productTypeOptions.push(this.otherObj);
  }
  get accompanyingConsumptiveProducts(): { fkProductType: number | string }[] {
    const products = this.getControl('accompanyingConsumptiveProducts').value;
    return Array.isArray(products) ? products : [];
  }

  get otherProduct(): string | null {
    return String(this.getControl('otherProduct').value ?? '').trim() || null;
  }

  get isOtherSelected(): boolean {
    return this.getControl('selectedProductType').value === 'other';
  }

  get otherProductEntry(): FormControl<string | null> {
    return this.getControl<string | null>('otherProductEntry');
  }

  get productRows() {
    const otherProduct = this.otherProduct;
    return otherProduct
      ? [...this.accompanyingConsumptiveProducts, { otherProduct }]
      : this.accompanyingConsumptiveProducts;
  }

  addToConsumptiveProducts() {
    const select = this.getControl('selectedProductType');
    const fkProductType = select.value;
    if (fkProductType == null || fkProductType === '') {
      select.markAsTouched();
      this.getControl('accompanyingConsumptiveProducts').markAsTouched();
      return;
    }

    if (fkProductType === 'other') {
      this.otherProductEntry.markAsTouched();
      if (this.otherProductEntry.invalid) return;
      this.getControl('otherProduct').setValue(this.otherProductEntry.value!.trim());
    } else if (!this.accompanyingConsumptiveProducts.some((product) => product.fkProductType == fkProductType)) {
      this.getControl('accompanyingConsumptiveProducts').setValue([...this.accompanyingConsumptiveProducts, { fkProductType }]);
    }
    select.reset();
    this.productPicker.reset(null, { emitEvent: false });
    this.onProductTypeSelectionChange();
  }

  deleteConsumptiveProduct(index: number) {
    if (index === this.accompanyingConsumptiveProducts.length) {
      this.getControl('otherProduct').setValue(null);
      return;
    }
    this.getControl('accompanyingConsumptiveProducts').setValue(
      this.accompanyingConsumptiveProducts.filter((_, productIndex) => productIndex !== index)
    );
  }

  onProductTypeSelectionChange() {
    this.otherProductEntry.reset({
      value: this.isOtherSelected ? this.otherProduct : null,
      disabled: !this.isOtherSelected,
    });
  }

  get totalParticipationRate(): number {
    return this.summitProduct.reduce((sum, p) => sum + (p?.participationRate ?? 0), 0);
  }
  get remainingParticipationRate(): number {
    return Math.max(100 - this.totalParticipationRate, 0);
  }
  get coveragePercentage(): number {
    return Math.min(this.totalParticipationRate, 100);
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

  //#region handle hasSponsorsAndParticipantsExhibition
  changeHasSponsorsAndParticipantsExhibition() {
    this.hasSponsorsAndParticipantsExhibition = this.form.get(
      'hasSponsorsAndParticipantsExhibition'
    )?.value as boolean;
    if (this.hasSponsorsAndParticipantsExhibition === false) {
      this.form.patchValue({
        internationalExhibitorsCount: null,
        localExhibitorsCount: null,
        totalPlannedAllocatedArea: null,
      });
    }
    setRequiredForControls(
      [
        this.form.get('internationalExhibitorsCount'),
        this.form.get('localExhibitorsCount'),
        this.form.get('totalPlannedAllocatedArea'),
      ],
      this.hasSponsorsAndParticipantsExhibition
    );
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
      docId: this.docId || null,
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

   //#region  Accompanying Exhibition (first section inputs )
  // the accompanying exhibition's rented area must be less than the event's rented area (venue step);
  // shown under the field, and on submit the stepper sends the user back to this step
  bindExhibitionAreaValidation() {
    bindExhibitionAreaBelowEventArea(
      this.form.get('amountOfRentedSpaceForParticipants'),
      () => this.stepper?.valueOf<any>('event-location')?.amountOfRentedSpace
    );
  }
  //#endregion
  async beforeNext(): Promise<boolean> {
    this.stepper
      .formOf('event-details')
      ?.get('fkServiceId')
      ?.setValue(SERVICES_ENUM.ACCOMPANYING_CONSUMPTIVE);
    //#region  before next of logic product
    const products = this.summitProduct;
    const totalParticipation = products.reduce(
      (sum, p) => sum + (Number(p?.participationRate) ?? 0),
      0
    );
    // if (products.length < 4) {
    //   this.openAlertModal('VALIDATION.MIN_PRODUCTS_REQUIRED');
    //   return false;
    // }
    if (totalParticipation > 100) {
      this.openAlertModal('VALIDATION.PARTICIPATION_PERCENT_MUST_EQUAL_100');
      return false;
    }
    if (this.form.get('summitSideEvent')?.invalid) {
      this.form.get('summitSideEvent')?.markAsTouched();
      return false;
    }
    if (this.form.get('summitSponsors')?.invalid) {
      this.form.get('summitSponsors')?.markAsTouched();
      return false;
    }


    //#endregion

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
