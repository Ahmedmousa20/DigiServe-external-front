import { participantListEntry, sideEventEntryFields, sponsorEntryFields } from '../../../shared/participant-list-entry';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { TranslateModule } from '@ngx-translate/core';
import {
  handleAddValidationRequiredToggle,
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
import { requiredNoWhitespaceValidator } from '@shared/validators/custom-validators';
import { LookupModel } from '@shared/models/features/lookups/lookup';
interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups';

@Component({
  selector: 'app-consumptive-participants',
  imports: [
    InputNumberModule,
    InputText,
    TableModule,
    Select,
    MultiSelectModule,
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    ValidationMessagesComponent,
    FileUploadComponent,
    AttachmentOneFilePreviewComponent,
  ],
  templateUrl: './consumptive-participants.component.html',
  styleUrl: './consumptive-participants.component.scss',
})
export class ConsumptiveExhibitionParticipantsComponent implements OnInit, FormWizardStepComponent {
  value1: number = 50;
  attendance: any[] = [];
  selectedTargetGroups: string[] = [];
  subscription: Subscription[] = [];
  targetGroupOptions: any[] = [];

  selectionConfig: Record<SelectionConfigKeys, SelectionConfig> = {
    targetGroups: {
      formControlName: 'consumptiveTargetEntities',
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
  productTypeOptions: any;
  productTypeFromResolver: LookupModel[] = [];
  //#endregion

  //#region sponsors
  consumptiveSponsors: any[] = [];
  hasEventSponsors: boolean = true;
  //#endregion

  //#region event details
  consumptiveSideEvent: any[] = [];

  //#endregion
  isEventOrWorkShopExist: boolean = true;
  hasAccompanyingEvents: boolean = true;
  selected!: string;
  selectedMediaCoverage: string[] = [];
  form!: FormGroup;
  stepper!: StepperApi;

  //#region Dependencies
  activatedRoute = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  private readonly destroyRef = inject(DestroyRef);
  //#endregion
  private static readonly productsRequired: ValidatorFn = ({ parent, value }) => {
    const other = String(parent?.get('otherProduct')?.value ?? '').trim();
    return other || (Array.isArray(value) && value.length > 0) ? null : { required: true };
  };

  entries!: ReturnType<typeof this.createEntries>;

  private createEntries() {
    return {
      sponsor: participantListEntry(this.getControl('consumptiveSponsors'), sponsorEntryFields, 'hasEventSponsors'),
      sideEvent: participantListEntry(
        this.getControl('consumptiveSideEvent'),
        () => sideEventEntryFields(true),
        'hasAccompanyingEvents'
      ),
      product: participantListEntry(this.getControl('consumptiveProduct'), () => new FormGroup({
        productType: new FormControl<number | string | null>(null, Validators.required),
        otherProduct: new FormControl<string | null>({ value: null, disabled: true }, requiredNoWhitespaceValidator()),
      })),
    };
  }

  get selectedProductType() {
    return this.entries.product.fields.controls.productType;
  }

  get otherProductEntry() {
    return this.entries.product.fields.controls.otherProduct;
  }

  ngOnInit() {
    const products = this.getControl('consumptiveProduct');
    products.addValidators(ConsumptiveExhibitionParticipantsComponent.productsRequired);
    products.updateValueAndValidity({ emitEvent: false });
    const targets = this.getControl('consumptiveTargetEntities');
    if (targets.value == null) targets.setValue([], { emitEvent: false });

    this.loadSideEvents();
    this.loadMediaCoverage();
    this.loadCheckBoxesWhichChecked();
    this.subscription.push(
      handleAddValidationRequiredToggle(
        this.form,
        'consumptiveTargetEntities',
        'otherTargetEntity',
        'other'
      )
    );
    this.changeHasAccompanyingEvents();
    this.changeHasEventSponsors();
    this.loadTargetEntities();
    this.loadSponsers();
    this.assignDataOfLookUpToVariables();
    this.loadProductTypesLookupFromResolver();
    this.entries = this.createEntries();
    this.bindSideEventValidation();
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
    if (this.form.get('consumptiveSideEvent')?.value) {
      this.consumptiveSideEvent = this.form.get('consumptiveSideEvent')?.value || [];
    }
  }
  loadMediaCoverage() {
    debugger;
    if (this.targetGroupOptions.length) {
      return;
    }
    this.targetGroupOptions = [...(this.activatedRoute.snapshot.data['list']?.participatingEntities || [])];
    this.targetGroupOptions.push(this.otherObj);
    this.selectionConfig = {
      targetGroups: {
        formControlName: 'consumptiveTargetEntities',
        selectedValues: this.selectedTargetGroups,
        options: this.targetGroupOptions,
      },
    };
  }
  loadCheckBoxesWhichChecked() {
    if (this.form.get('consumptiveTargetEntities')?.value) {
      this.selectionConfig.targetGroups.selectedValues = this.form.get(
        'consumptiveTargetEntities'
      )?.value;
    }
  }
  loadTargetEntities() {
    if (this.form.get('consumptiveTargetEntities')?.value) {
      this.selectionConfig.targetGroups.selectedValues = this.form.get(
        'consumptiveTargetEntities'
      )?.value;
    }
  }
  //#endregion

  //#region load product types
  assignDataOfLookUpToVariables() {
    this.productTypeOptions = [...(this.activatedRoute.snapshot.data['list']?.productTypes || [])];
    this.productTypeOptions.push(this.otherObj);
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
  get consumptiveProduct(): { fkProductType: number | string; participationRate?: number }[] {
    const products = this.getControl('consumptiveProduct').value;
    return Array.isArray(products) ? products : [];
  }

  get otherProduct(): string | null {
    return String(this.getControl('otherProduct').value ?? '').trim() || null;
  }

  get isOtherSelected(): boolean {
    return this.selectedProductType.value === 'other';
  }

  get productRows() {
    const otherProduct = this.otherProduct;
    return otherProduct
      ? [...this.consumptiveProduct, { otherProduct }]
      : this.consumptiveProduct;
  }

  addToConsumptiveProducts() {
    const entry = this.entries.product;
    if (!entry.check()) return;
    const fkProductType = this.selectedProductType.value;

    if (fkProductType === 'other') {
      this.getControl('otherProduct').setValue(this.otherProductEntry.value!.trim());
      this.getControl('consumptiveProduct').updateValueAndValidity();
    } else {
      this.getControl('consumptiveProduct').setValue([...this.consumptiveProduct, { fkProductType }]);
    }
    entry.reset();
    this.otherProductEntry.disable();
  }

  deleteConsumptiveProduct(index: number) {
    if (index === this.consumptiveProduct.length) {
      this.getControl('otherProduct').setValue(null);
      this.getControl('consumptiveProduct').updateValueAndValidity();
      return;
    }
    this.getControl('consumptiveProduct').setValue(
      this.consumptiveProduct.filter((_, productIndex) => productIndex !== index)
    );
  }

  onProductTypeSelectionChange() {
    this.otherProductEntry.reset(this.isOtherSelected ? this.otherProduct : null);
    if (this.isOtherSelected) {
      this.otherProductEntry.enable();
    } else {
      this.otherProductEntry.disable();
    }
  }

  get totalParticipationRate(): number {
    return this.consumptiveProduct.reduce((sum, p) => sum + (p?.participationRate ?? 0), 0);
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
    setRequiredForControls(
      [this.getControl('consumptiveSponsors')],
      this.hasEventSponsors === true
    );
  }

  addSponsor() {
    const entry = this.entries.sponsor;
    if (!entry.check()) return;

    const { sponsorName, sponsorshipCategory } = entry.fields.getRawValue();
    this.consumptiveSponsors.push({
      sponsorName: sponsorName.trim(),
      sponsorshipCategory: sponsorshipCategory.trim(),
    });
    this.form.patchValue({ consumptiveSponsors: this.consumptiveSponsors });
    entry.reset();
  }

  deleteSponsor(index: number) {
    this.consumptiveSponsors.splice(index, 1);
    this.form.patchValue({ consumptiveSponsors: this.consumptiveSponsors });
  }

  loadSponsers() {
    if (this.form.get('consumptiveSponsors')?.value) {
      this.consumptiveSponsors = this.form.get('consumptiveSponsors')?.value;
    }
  }
  //#endregion

  //#region handle EventOrWorkShopExist
  handleChangeEventOrWorkShopExist() {
    this.isEventOrWorkShopExist = this.form.get('hasAssociatedLecturesOrWorkshops')
      ?.value as boolean;
    setRequiredForControls(
      [this.form.get('speakersCount'), this.form.get('exhibitionAssociatedLecturesAndWorkshops')],
      this.isEventOrWorkShopExist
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
    this.form.get(config.formControlName)?.setValue(updatedValues);
  }
  //#endregion

  //#region has Accompanying Events الفعاليه المصاحبة
  private bindSideEventValidation() {
    const sideEvents = this.getControl('consumptiveSideEvent');
    const showEntryErrors = () => {
      if (sideEvents.touched && sideEvents.hasError('required')) {
        this.entries.sideEvent.fields.markAllAsTouched();
      }
    };
    showEntryErrors();
    sideEvents.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(showEntryErrors);
  }

  changeHasAccompanyingEvents() {
    this.hasAccompanyingEvents = this.form.get('hasAccompanyingEvents')?.value as boolean;
    setRequiredForControls(
      [this.getControl('consumptiveSideEvent')],
      this.hasAccompanyingEvents === true
    );
    this.getControl('consumptiveSideEvent').updateValueAndValidity();
  }
  addSideEvent() {
    const entry = this.entries.sideEvent;
    if (!entry.check()) return;

    const { eventName, eventDescription, docName, docId } = entry.fields.getRawValue();
    this.consumptiveSideEvent.push({
      name: eventName.trim(),
      description: eventDescription.trim(),
      docName: docId ? docName : '',
      docId,
    });
    this.form.patchValue({ consumptiveSideEvent: this.consumptiveSideEvent });
    entry.reset();
  }
  deleteSideEvent(index: number) {
    this.consumptiveSideEvent.splice(index, 1);

    this.form.patchValue({
      consumptiveSideEvent: this.consumptiveSideEvent,
    });
  }
  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    this.entries.sideEvent.fields.controls.docName.setValue(event.file.name);
  }

  //#endregion
  isCurrentLangEnglish() {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
}
