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

import { ConsumptiveDateComponent } from '../../../steps'; // Check this path - likely needs adjustment if steps/index export them
import { ConsumptivePlacementComponent } from '../../../steps/consumptive-placement/consumptive-placement.component';
import { ConsumptiveModificationPlaceComponent } from '../consumptive-modify-place-details/consumptive-modify-place.component';
import { ConsumptiveModificationDateComponent } from '../consumptive-modify-date/consumptive-modify-date.component';

import { FileUploadComponent } from '@shared/file-upload';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { setRequiredForControls } from '@core/utils/general-helper';
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { MODIFICATION_ATTACHMENT_CONTROLS, modificationSectionControls, toggleModificationSection } from '@core/utils/modification-section';
import { ConsumptiveEventDate } from '@shared/models/features/exhibition/consumptive/forms/consumptive-event-date';
import { ConsumptiveEventPlace } from '@shared/models/features/exhibition/consumptive/forms/consumptive-event-place';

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
    ConsumptiveModificationDateComponent,
    ConsumptivePlacementComponent,
    ConsumptiveModificationPlaceComponent,
    FileUploadComponent,
    ValidationMessagesComponent,
  ],
  templateUrl: './edit-request-data.component.html',
  styleUrl: './edit-request-data.component.scss',
})
export class EditRequestDataComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  consumptiveModificationModel: any;
  consumptiveSettings: SystemSettings[] = [];

  isDateChanged = false;
  isPlaceChanged = false;
  // controls of the date / place panels: only validated while their checkbox is ticked
  private readonly dateSectionControls = modificationSectionControls(new ConsumptiveEventDate(), MODIFICATION_ATTACHMENT_CONTROLS);
  private readonly placeSectionControls = modificationSectionControls(new ConsumptiveEventPlace(), MODIFICATION_ATTACHMENT_CONTROLS);
  filesResetOnce = false;
  dateFee = 0;
  placeFee = 0;
  FinancialFees = PaymentSalaryServicesEnum.COMMERCIAL; // Need to check if Consumptive has different fee enum? Assuming COMMERCIAL for now or similar Consumptive enum if exists. Using PaymentSalaryServicesEnum.COMMERCIAL as placeholder if Consumptive not available.

  @ViewChild('placeRef') placeComp?: ConsumptiveModificationPlaceComponent;
  @ViewChild('dateRef') dateComp?: ConsumptiveModificationDateComponent;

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
    // On backward navigation the step component is re-created (flags reset to false)
    // while the form is preserved — re-sync the flags from the form so the required
    // logic (e.g. checkIfDateChangedOnly) behaves the same as on forward navigation.
    this.isDateChanged = !!this.form.get('isDateChanged')?.value;
    this.isPlaceChanged = !!this.form.get('isPlaceChanged')?.value;
    this.loadConsumptiveSettings();
    this.toggleRequiredField();
    this.loadConsumptiveModificationFromApi();
    this.subscribeToLocationCategoryPermenantChange();
  }

  onModifyDateChange(event: Event) {
    this.isDateChanged = (event.target as HTMLInputElement).checked;
    toggleModificationSection(this.form, 'date', this.dateSectionControls, this.isDateChanged);
    this.toggleRequiredField();
    this.resetFilesOnce();
    this.form.updateValueAndValidity();
  }

  loadConsumptiveModificationFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];

    if (list?.consumptive) {
      this.consumptiveModificationModel = list.consumptive;
    } else {
      this.consumptiveModificationModel = list?.updateConsumptiveModification ?? null;
    }
  }

  private loadConsumptiveSettings(): void {
    this.consumptiveSettings =
      this.activatedRoute.snapshot.data['list']?.consumptiveSettings ?? [];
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
    const normalDatesRequired =
      !!this.form.get('isDateChanged')?.value &&
      !this.form.get('isEventHeldOnSeparateDays')?.value;

    setRequiredForControls(
      [
        this.form.get('issueDateGregorian'),
        this.form.get('dueDateGregorian'),
        this.form.get('issueDateHijri'),
        this.form.get('dueDateHijri'),
      ],
      normalDatesRequired
    );
    if (!this.form.get('isPlaceChanged')?.value && !this.form.get('isDateChanged')?.value) {
      setRequiredForControls(
        [
          this.form.get('eventLayoutDocId'),
          this.form.get('locationDescription'),
          this.form.get('locationLink'),
          this.form.get('municipalLicenseDocId'),
          this.form.get('neighborhood'),
          this.form.get('street'),
          this.form.get('bokkEventLocationDocId'),
          this.form.get('generalEventPlanDocId'),
          this.form.get('fkLocationId'),
        ],
        false
      );
    }
    if (this.isDateChanged || this.form.get('isDateChanged')?.value) {
      setRequiredForControls(
        [
          this.form.get('bokkEventLocationDocId'),
          this.form.get('generalEventPlanDocId'),
          this.form.get('fkLocationId'),
        ],
        true
      );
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
      setRequiredForControls(
        [
          this.form.get('bokkEventLocationDocId'),
          this.form.get('generalEventPlanDocId'),
          this.form.get('fkLocationId'),
        ],
        false
      );
      setRequiredForControls(this.getControls(this.locationControlsNonPermenant), true);
      this.form.updateValueAndValidity();
    }
  }
  subscribeToLocationCategoryPermenantChange() {
    this.form.get('isLocationCategoryPermenant')?.valueChanges.subscribe((isPermanent) => {
      if (!isPermanent) {
        setRequiredForControls(
          [
            this.form.get('bokkEventLocationDocId'),
            this.form.get('generalEventPlanDocId'),
            this.form.get('fkLocationId'),
          ],
          false
        );
      } else {
        setRequiredForControls(
          [
            this.form.get('bokkEventLocationDocId'),
            this.form.get('generalEventPlanDocId'),
            this.form.get('fkLocationId'),
          ],
          true
        );
      }

      // controls of the non permanent location are
      // required only when the selected location category is not permanent
      setRequiredForControls(this.getControls(this.locationControlsNonPermenant), !isPermanent);

      if (!this.form?.value.isDateChanged) {
        setRequiredForControls(
          [
            this.form.get('dueDateGregorian'),
            this.form.get('issueDateGregorian'),
            this.form.get('dueDateHijri'),
            this.form.get('issueDateHijri'),
          ],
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
    this.form.get('generalEventPlanDocId')?.reset(null);
  }

  private resetFilesOnce() {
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
      return false;
    }

    // a ticked modification must really change something compared to the licensed event
    const original = this.consumptiveModificationModel?.consumptiveDetails;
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
    const hasPeriodOrderError =
      this.form.hasError('reversedPendingPeriod') || this.form.hasError('reversedSavedPeriod');
    const panel = hasPeriodOrderError
      ? '0'
      : field?.closest<HTMLElement>('[data-panel]')?.dataset['panel'];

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
    'neighborhood',
    'street',
  ];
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
