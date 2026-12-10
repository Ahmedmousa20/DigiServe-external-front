import { requiredNoWhitespaceValidator } from '@shared/validators/custom-validators';
import { participantListEntry, sideEventEntryFields, sponsorEntryFields } from '../../../shared/participant-list-entry';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  InjectionToken,
  OnInit,
  WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { TranslateModule } from '@ngx-translate/core';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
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
import {
  commercialProductLimitReached,
  totalCommercialParticipationRate,
} from '@shared/models/features/exhibition/commercial/forms/commercial-event-preview';
interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups';

export const COMMERCIAL_PARTICIPANT_LIST_ERRORS_VISIBLE = new InjectionToken<WritableSignal<boolean>>(
  'Commercial participant list errors visible after submission'
);

@Component({
  selector: 'app-commercial-request-details',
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
  templateUrl: './commercial-preview.component.html',
  styleUrl: './commercial-preview.component.scss',
})
export class CommercialPreviewComponent implements OnInit, FormWizardStepComponent {
  value1: number = 50;
  attendance: any[] = [];
  selectedTargetGroups: string[] = [];
  subscription: Subscription[] = [];
  targetGroupOptions: any[] = [];

  selectionConfig: Record<SelectionConfigKeys, SelectionConfig> = {
    targetGroups: {
      formControlName: 'commercialTargetEntities',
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
  commercialProduct: any[] = [];
  showProductAddLimitMessage = false;
  //#endregion

  //#region sponsors
  commercialSponsors: any[] = [];
  hasEventSponsors: boolean = true;
  //#endregion

  //#region event details
  commercialSideEvent: any[] = [];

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
  private readonly listErrorsVisible = inject(COMMERCIAL_PARTICIPANT_LIST_ERRORS_VISIBLE, {
    optional: true,
  });
  protected readonly showListErrors = computed(() => this.listErrorsVisible?.() ?? true);
  //#endregion
  entries!: ReturnType<typeof this.createEntries>;

  private createEntries() {
    return {
      sponsor: participantListEntry(this.getControl('commercialSponsors'), sponsorEntryFields, 'hasEventSponsors'),
      sideEvent: participantListEntry(
        this.getControl('commercialSideEvent'),
        () => sideEventEntryFields(false),
        'hasAccompanyingEvents'
      ),
      product: participantListEntry(
        this.getControl('commercialProduct'),
        () => new FormGroup({
          productType: new FormControl('', { nonNullable: true, validators: requiredNoWhitespaceValidator() }),
          participationRate: new FormControl<number | null>(null, Validators.required),
        }),
        ({ value }) => !Array.isArray(value) || !commercialProductLimitReached(value)
      ),
    };
  }

  ngOnInit() {
    const targets = this.getControl('commercialTargetEntities');
    if (targets.value == null) targets.setValue([], { emitEvent: false });

    this.loadProductTypes();
    this.loadSideEvents();
    this.loadMediaCoverage();
    this.loadCheckBoxesWhichChecked();
    this.handleChangeEventOrWorkShopExist();
    this.subscription.push(
      handleAddValidationRequiredToggle(
        this.form,
        'commercialTargetEntities',
        'otherTargetEntity',
        'other'
      )
    );
    this.changeHasAccompanyingEvents();
    this.loadTargetEntities();
    this.loadSponsers();
    this.changeHasEventSponsors();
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
  loadProductTypes() {
    if (this.form.get('commercialProduct')?.value) {
      this.commercialProduct = this.form.get('commercialProduct')?.value;
    }
  }
  loadSideEvents() {
    if (this.form.get('commercialSideEvent')?.value) {
      this.commercialSideEvent = this.form.get('commercialSideEvent')?.value;
    }
  }
  loadMediaCoverage() {
    if (this.targetGroupOptions.length) {
      return;
    }
    this.targetGroupOptions = [...(this.activatedRoute.snapshot.data['list']?.participatingEntities || [])];
    this.targetGroupOptions.push(this.otherObj);
    this.selectionConfig = {
      targetGroups: {
        formControlName: 'commercialTargetEntities',
        selectedValues: this.selectedTargetGroups,
        options: this.targetGroupOptions,
      },
    };
  }
  loadCheckBoxesWhichChecked() {
    if (this.form.get('commercialTargetEntities')?.value) {
      this.selectionConfig.targetGroups.selectedValues = this.form.get(
        'commercialTargetEntities'
      )?.value;
    }
  }
  loadTargetEntities() {
    if (this.form.get('commercialTargetEntities')?.value) {
      this.selectionConfig.targetGroups.selectedValues = this.form.get(
        'commercialTargetEntities'
      )?.value;
    }
  }

  //#endregion

  //#region handle product types
  addToCommercialProducts() {
    const products = this.getControl('commercialProduct');
    if (commercialProductLimitReached(this.commercialProduct)) {
      this.showProductAddLimitMessage =
        !this.showListErrors() || !products.hasError(ValidationErrorKeyEnum.PRODUCTS_MAX_AND_TOTAL);
      return;
    }

    this.showProductAddLimitMessage = false;
    const entry = this.entries.product;
    if (!entry.check()) return;

    const { productType, participationRate } = entry.fields.getRawValue();
    this.commercialProduct.push({
      productType: productType.trim(),
      participationRate: String(participationRate),
    });
    this.form.patchValue({ commercialProduct: this.commercialProduct });
    entry.reset();
  }

  deleteCommercialProduct(index: number) {
    this.showProductAddLimitMessage = false;
    this.commercialProduct.splice(index, 1);
    this.form.patchValue({ commercialProduct: this.commercialProduct });
  }
  get totalParticipationRate(): number {
    return totalCommercialParticipationRate(this.commercialProduct);
  }
  get remainingParticipationRate(): number {
    return Math.max(100 - this.totalParticipationRate, 0);
  }
  get coveragePercentage(): number {
    return Math.min(this.totalParticipationRate, 100);
  }
  //#endregion

  //#region handle Commercial Sponsors
  changeHasEventSponsors() {
    this.hasEventSponsors = this.form.get('hasEventSponsors')?.value as boolean;
    setRequiredForControls(
      [this.getControl('commercialSponsors')],
      this.hasEventSponsors === true
    );
    if(this.hasEventSponsors == false) {
      this.commercialSponsors = [];
      this.form.patchValue({ commercialSponsors: this.commercialSponsors });
    }

  }

  addSponsor() {
    const entry = this.entries.sponsor;
    if (!entry.check()) return;

    const { sponsorName, sponsorshipCategory } = entry.fields.getRawValue();
    this.commercialSponsors.push({
      sponsorName: sponsorName.trim(),
      sponsorshipCategory: sponsorshipCategory.trim(),
    });
    this.form.patchValue({ commercialSponsors: this.commercialSponsors });
    entry.reset();
  }

  deleteSponsor(index: number) {
    this.commercialSponsors.splice(index, 1);
    this.form.patchValue({ commercialSponsors: this.commercialSponsors });
  }

  loadSponsers() {
    if (this.form.get('commercialSponsors')?.value) {
      this.commercialSponsors = this.form.get('commercialSponsors')?.value;
    }
  }
  //#endregion

  //#region handle EventOrWorkShopExist
  handleChangeEventOrWorkShopExist() {
    this.isEventOrWorkShopExist = this.form.get('hasAssociatedLecturesOrWorkshops')
      ?.value as boolean;
    setRequiredForControls(
      [ this.form.get('exhibitionAssociatedLecturesAndWorkshops')],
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
    const sideEvents = this.getControl('commercialSideEvent');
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
      [this.getControl('commercialSideEvent')],
      this.hasAccompanyingEvents === true
    );
    this.getControl('commercialSideEvent').updateValueAndValidity();
  }
  addSideEvent() {
    const entry = this.entries.sideEvent;
    if (!entry.check()) return;

    const { eventName, eventDescription, docName, docId } = entry.fields.getRawValue();
    this.commercialSideEvent.push({
      name: eventName.trim(),
      description: eventDescription.trim(),
      docName: docId ? docName : '',
      docId,
    });
    this.form.patchValue({ commercialSideEvent: this.commercialSideEvent });
    entry.reset();
  }
  deleteSideEvent(index: number) {
    this.commercialSideEvent.splice(index, 1);

    this.form.patchValue({
      commercialSideEvent: this.commercialSideEvent,
    });
  }
  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    this.entries.sideEvent.fields.controls.docName.setValue(event.file.name);
  }

  //#endregion
  async beforeNext(): Promise<boolean> {
    // No popup: the message is shown inline under the side events section
    return !(this.commercialSideEvent.length < 1 && this.hasAccompanyingEvents);
  }
  //#endregion
}
