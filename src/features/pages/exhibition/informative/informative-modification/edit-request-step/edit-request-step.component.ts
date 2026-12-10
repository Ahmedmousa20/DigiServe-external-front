import { Component, inject } from '@angular/core';
import { FormGroup, FormBuilder, ReactiveFormsModule, FormsModule, FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AccordionContent, AccordionPanel, AccordionHeader, Accordion } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { StepperApi, WizardStepComponent } from '@shared/components/stepper';
import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';
import { ActivatedRoute } from '@angular/router';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { EventDateComponent, EventPlaceDetailsComponent } from '../../steps';
import { TranslateModule } from '@ngx-translate/core';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { SummaryInformativeModificationStore } from '@core/state/summary-informative-modification.store';
import { LanguageService } from '@core/services/shared/language.service';
import { FileUploadComponent } from '@shared/file-upload';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { ToastService } from '@core/services/shared/toast.service';
import { isEventDateChanged } from '@shared/utils/event-modification-changes.util';

interface TypeOption {
  name: string;
  value: 'دائم' | 'مؤقت';
}

@Component({
  selector: 'app-edit-request-step',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    AccordionContent,
    AccordionPanel,
    AccordionHeader,
    Accordion,
    TableModule,
    EventPlaceDetailsComponent,
    EventDateComponent,
    TranslateModule,
    FileUploadComponent,
    ValidationMessagesComponent,
  ],
  templateUrl: './edit-request-step.component.html',
  styleUrls: ['./edit-request-step.component.scss'],
})
export class EditRequestStepComponent implements WizardStepComponent {
  form!: FormGroup;
  attendance: any[] = [];
  types: TypeOption[] = [
    { name: 'دائم', value: 'دائم' },
    { name: 'مؤقت', value: 'مؤقت' },
  ];
  selectedType?: TypeOption;
  showDetails = true;
  isPlaceChanged = false;
  isDateChanged = false;
  modificationData: any;

  FinancialFees = PaymentSalaryServicesEnum.INFORMATIVE;
  activatedRoute = inject(ActivatedRoute);
  informativeModel: Informative;
  declare stepper: StepperApi;
  summaryInformativeModificationStore = inject(SummaryInformativeModificationStore);
  languageService = inject(LanguageService);
  private toast = inject(ToastService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  summaryData: any;

  get isPermanent(): boolean {
    return this.selectedType?.value === 'دائم';
  }

  get isLocationCategoryPermenant(): boolean {
    return this.form.get('informativePlaceModel.isLocationCategoryPermenant')?.value;
  }

  getControl(name: string): FormControl {
    return this.form.get(`informativePlaceModel.${name}`) as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    public model: InformativeModification
  ) {
    const ctx = this.activatedRoute.snapshot.data['modificationContext'];
    this.informativeModel = ctx.informative;
    // Build the form from the model
    this.form = this.fb.group(this.model.buildForm(this.fb));
    // this.summaryInformativeModificationStore.isDateAndPlaceChanged.set(this.form.value.isDateChanged || this.form.value.isPlaceChanged);
    // this.summaryInformativeModificationStore.isDateChanged.set(this.form.value.isDateChanged);
  }
  ngOnInit(): void {
    this.modificationData = this.activatedRoute.snapshot.data['modificationContext'];
    this.summaryData = this.summaryInformativeModificationStore.summary();
    this.form.get('isPlaceChanged')?.valueChanges.subscribe(() => {
      this.summaryInformativeModificationStore.isPlaceChanged.set(this.form.get('isPlaceChanged')?.value);
    });
    this.form.get('isDateChanged')?.valueChanges.subscribe(() => {
      this.summaryInformativeModificationStore.isDateChanged.set(this.form.get('isDateChanged')?.value);
    });

    // Reset files when date or place changes
    this.form.get('isDateChanged')?.valueChanges.subscribe(() => this.resetFiles());
    this.form.get('isPlaceChanged')?.valueChanges.subscribe(() => this.resetFiles());
  }

  resetFiles() {
    const placeModel = this.form.get('informativePlaceModel');
    if (placeModel) {
      placeModel.get('municipalLicenseDocId')?.reset(null);
      placeModel.get('siteOwnerApprovalDocId')?.reset(null);
      placeModel.get('eventLayoutDocId')?.reset(null);
      placeModel.get('bokkEventLocationDocId')?.reset(null);
    }
  }

  onModifyDateChange(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.isDateChanged = checked;
  }

  onModifyPlaceChange(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.isPlaceChanged = checked;
  }

  beforeNext() {
    const dateForm = this.form.get('informativeDateModel') as FormGroup;
    if (
      this.form.get('isDateChanged')?.value &&
      this.informativeModel?.informativeDate &&
      !isEventDateChanged(dateForm, this.informativeModel.informativeDate)
    ) {
      this.toast.show('warn', 'INFORMATIVE.CHANGE_DATE_OR_TIME');
      return false;
    }
    if (this.form.value.isPlaceChanged || this.form.value.isDateChanged) return true;
    else return false;
  }
}
