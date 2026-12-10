import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { findFirstInvalidField, focusFirstInvalidField } from '@core/utils/focus-first-invalid-field';
import { isEventDateChanged, isEventPlaceChanged } from '@shared/utils/event-modification-changes.util';
import { DatePickerModule } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { AccordionModule } from 'primeng/accordion';
import { Select } from 'primeng/select';
import { InputNumber } from 'primeng/inputnumber';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { TranslateModule } from '@ngx-translate/core';
import { InformativeModificationV2PlaceComponent } from '../informative-modify-place-details/informative-modify-place.component';
import { InformativeModificationV2DateComponent } from '../informative-modify-date/informative-date.component';

import { FileUploadComponent } from '@shared/file-upload';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { setRequiredForControls } from '@core/utils/general-helper';
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { MODIFICATION_ATTACHMENT_CONTROLS, modificationSectionControls, toggleModificationSection } from '@core/utils/modification-section';
import { InformativeDateModificationV2 } from '@shared/models/features/exhibition/informative/informative-modification-v2/forms/informative-date-modification-v2';
import { InformativeEventPlace } from '@shared/models/features/exhibition/informative/forms/informative-event-place';

interface type {
  name: string;
  value: 'دائم' | 'مؤقت';
}

@Component({
  selector: 'app-edit-request-data',
  standalone: true,
  imports: [
    CommonModule,
    DatePickerModule,
    AccordionModule,
    TableModule,
    Select,
    InputNumber,
    FormsModule,
    InputText,
    Textarea,
    TranslateModule,
    ReactiveFormsModule,
    InformativeModificationV2DateComponent,
    InformativeModificationV2PlaceComponent,
    FileUploadComponent,
    ValidationMessagesComponent,
  ],
  templateUrl: './edit-request-data.component.html',
  styleUrl: './edit-request-data.component.scss',
})
export class EditRequestDataComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  informativeModificationModel: any;

  isDateChanged = false;
  isPlaceChanged = false;
  // controls of the date / place panels: only validated while their checkbox is ticked
  private readonly dateSectionControls = modificationSectionControls(new InformativeDateModificationV2(), MODIFICATION_ATTACHMENT_CONTROLS);
  private readonly placeSectionControls = modificationSectionControls(new InformativeEventPlace(), MODIFICATION_ATTACHMENT_CONTROLS);
  filesResetOnce = false;
  FinancialFees = PaymentSalaryServicesEnum.INFORMATIVE;

  @ViewChild('placeRef') placeComp?: InformativeModificationV2PlaceComponent;
  @ViewChild('dateRef') dateComp?: InformativeModificationV2DateComponent;

  activatedRoute = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  dialog = inject(MatDialog);
  private cd = inject(ChangeDetectorRef);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  // open accordion panel ('0' date, '1' place, '2' attachments), only one is open at a time
  activePanel?: string;
  // length of the accordion open/close animation (PrimeNG default 400ms)
  private readonly panelTransitionMs = 450;
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;

  ngOnInit(): void {
    console.log(this.form.value);
    this.toggleRequiredField();
    this.loadInformativeModificationV2FromApi();
    this.subscribeToLocationCategoryPermenantChange();
    this.makeWorkPlanDocIdNotRequired();
  }

  onModifyDateChange(event: Event) {
    this.isDateChanged = (event.target as HTMLInputElement).checked;
    toggleModificationSection(this.form, 'date', this.dateSectionControls, this.isDateChanged);
    this.toggleRequiredField();
    this.resetFilesOnce();
    this.form.updateValueAndValidity();
  }

  loadInformativeModificationV2FromApi() {
    const list = this.activatedRoute.snapshot.data['list'];

    if (list?.informative) {
      this.informativeModificationModel = list.informative;
    } else {
      this.informativeModificationModel = list?.updateInformativeModification ?? null;
    }
  }

  onModifyPlaceChange(event: Event) {
    this.isPlaceChanged = (event.target as HTMLInputElement).checked;
    toggleModificationSection(this.form, 'place', this.placeSectionControls, this.isPlaceChanged);
    this.toggleRequiredField();
    this.resetFilesOnce();
    this.form.updateValueAndValidity();
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  toggleRequiredField() {
    const required = this.isDateChanged || this.isPlaceChanged;
    if (!this.form.get('isPlaceChanged')?.value && !this.form.get('isDateChanged')?.value) {
      setRequiredForControls(
        [
          this.form.get('eventLayoutDocId'),
          this.form.get('locationDescription'),
          this.form.get('locationLink'),
          this.form.get('municipalLicenseDocId'),
          this.form.get('siteOwnerApprovalDocId'),
          this.form.get('neighborhood'),
          this.form.get('street'),
          this.form.get('bokkEventLocationDocId'),
        ],
        false
      );
    }
    if (this.isDateChanged) {
      setRequiredForControls([this.form.get('bokkEventLocationDocId')], true);
      setRequiredForControls(this.getControls(this.locationControlsNonPermenant), false);
      this.form.updateValueAndValidity();
    }
    if (
      this.form.get('isPlaceChanged')?.value &&
      this.form.get('isLocationCategoryPermenant')?.value
    ) {
      setRequiredForControls(this.getControls(this.locationControlsNonPermenant), false);
      setRequiredForControls([this.form.get('bokkEventLocationDocId')], true);
      this.form.updateValueAndValidity();
    } else if (
      this.form.get('isPlaceChanged')?.value &&
      !this.form.get('isLocationCategoryPermenant')?.value
    ) {
      setRequiredForControls(this.getControls(this.locationControlsNonPermenant), true);
      setRequiredForControls([this.form.get('bokkEventLocationDocId')], false);
      this.form.updateValueAndValidity();
    }
    this.checkIfDateChangedOnly();
  }

  checkIfDateChangedOnly() {
    if (
      this.isDateChanged &&
      !this.isPlaceChanged &&
      this.form.get('isLocationCategoryPermenant')?.value == false
    ) {
      setRequiredForControls([this.form.get('bokkEventLocationDocId')], false);
      setRequiredForControls(this.getControls(this.locationControlsNonPermenant), true);
      setRequiredForControls(this.getControls(this.locationControlsPermenant), false);
      this.form.updateValueAndValidity();
    }
  }
  subscribeToLocationCategoryPermenantChange() {
    this.form.get('isLocationCategoryPermenant')?.valueChanges.subscribe((isPermanent) => {
      if (!isPermanent) {
        setRequiredForControls([this.form.get('bokkEventLocationDocId')], false);
      } else {
        setRequiredForControls([this.form.get('bokkEventLocationDocId')], true);
      }

      // controls of the non permanent location (siteOwnerApprovalDocId, ...) are
      // required only when the selected location category is not permanent
      setRequiredForControls(this.getControls(this.locationControlsNonPermenant), !isPermanent);

      if (
        this.form?.value.isLocationCategoryPermenant == false &&
        this.form?.value.isDateChanged == null
      ) {
        setRequiredForControls(
          [this.form.get('dueDateGregorian'), this.form.get('issueDateGregorian')],
          false
        );
      }
    });
  }

  private resetFiles() {
    this.form.get('eventLayoutDocId')?.reset(null);
    this.form.get('municipalLicenseDocId')?.reset(null);
    this.form.get('siteOwnerApprovalDocId')?.reset(null);
    this.form.get('bokkEventLocationDocId')?.reset(null);
  }

  private resetFilesOnce() {
    debugger;
    if (
      (this.isDateChanged || this.isPlaceChanged) &&
      (!this.form.get('filesResetOnce')?.value as boolean)
    ) {
      this.resetFiles();
      this.form.get('filesResetOnce')?.setValue(true, { emitEvent: false });
    }
  }
  openAlertModal(messageKey: string): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: messageKey,
      },
    });
  }
  beforeForward(): boolean {
    return this.placeComp?.beforeForward() ?? true;
  }

  async beforeNext(): Promise<boolean> {
    const isDateChecked = this.form.get('isDateChanged')?.value;
    const isPlaceChecked = this.form.get('isPlaceChanged')?.value;

    if (!isDateChecked && !isPlaceChecked) {
      this.openAlertModal('INFORMATIVE.CHOOSE_LOCATION_OR_DATE');
      return false; // يمنع الانتقال
    }

    // a ticked modification must really change something compared to the licensed event
    const original = this.informativeModificationModel?.informativeDetails;
    if (isDateChecked && original && !isEventDateChanged(this.form, original)) {
      this.openAlertModal('INFORMATIVE.CHANGE_DATE_OR_TIME');
      return false;
    }
    if (original && isPlaceChecked && !isEventPlaceChanged(this.form, original)) {
      this.openAlertModal('INFORMATIVE.CHOOSE_LOCATION_OR_DATE');
      return false;
    }
    const placeValid = await (this.placeComp?.beforeNext?.() ?? true);
    const dateValid = await (this.dateComp?.beforeNext?.() ?? true);

    return placeValid && dateValid;
  }

  // Next blocked by an invalid field: the field can sit in a closed panel, so open that panel,
  // then scroll to the field and tell the user
  onInvalidNext(): void {
    this.cd.detectChanges();

    const root = this.host.nativeElement;
    const field = findFirstInvalidField(root);
    const panel = field?.closest<HTMLElement>('[data-panel]')?.dataset['panel'];

    if (!panel || panel === this.activePanel) {
      focusFirstInvalidField(root);
      return;
    }
    this.activePanel = panel;
    this.cd.detectChanges();
    setTimeout(() => focusFirstInvalidField(root), this.panelTransitionMs);
  }
  // list of controls that need to be reset when the user changes the date or place
  private readonly locationControlsNonPermenant = [
    'eventLayoutDocId',
    'locationDescription',
    'locationLink',
    'municipalLicenseDocId',
    'siteOwnerApprovalDocId',
    'neighborhood',
    'street',
  ];
  private readonly locationControlsPermenant = [
    'amountOfRentedSpace',
    'numberRegions',
    'fkLocationId',
    'bokkEventLocationDocId',
  ];

  // make workPlanDocId IS NOT required IN ANY CASES BECOUSE IT NOT USED
  makeWorkPlanDocIdNotRequired() {
    setRequiredForControls([this.form.get('workplanDocId')], false);
  }

  private getControls(names: string[]) {
    return names.map((name) => this.form.get(name)).filter((ctrl) => !!ctrl);
  }

  attendance: any[] = [];
  types: type[] | undefined;
  selectedType: type | undefined;
  showDetails = true;

  get isPermanent(): boolean {
    return this.selectedType?.value === 'دائم';
  }
}
