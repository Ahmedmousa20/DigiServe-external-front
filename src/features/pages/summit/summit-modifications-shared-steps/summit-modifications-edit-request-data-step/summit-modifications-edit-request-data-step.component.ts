import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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

import { ForumModificationPlaceComponent } from '../../forum/forum-modification/steps/forum-modify-place-details/forum-modify-place.component';

import { FileUploadComponent } from '@shared/file-upload';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { setRequiredForControls } from '@core/utils/general-helper';
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { ForumModificationDateComponent } from '../../forum/forum-modification/steps/forum-modify-date/forum-date.component';
import { SummitModificationDateComponent } from '../summit-modification-date-step/summit-modification-date.component';
import { SummitModificationPlaceComponent } from '../summit-modification-place-step/summit-modification-place.component';
import { findFirstInvalidField, focusFirstInvalidField } from '@core/utils/focus-first-invalid-field';
import { isEventDateChanged, isEventPlaceChanged } from '@shared/utils/event-modification-changes.util';
import { MODIFICATION_ATTACHMENT_CONTROLS, modificationSectionControls, toggleModificationSection } from '@core/utils/modification-section';
import { SharedSummitEventDates } from '@shared/models/features/summit/summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventPlace } from '@shared/models/features/summit/summit-shared-model/summit-shared-event-place';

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
    FormsModule,
    TranslateModule,
    ReactiveFormsModule,
    FileUploadComponent,
    ValidationMessagesComponent,
    SummitModificationDateComponent,
    SummitModificationPlaceComponent,
  ],
  templateUrl: './summit-modifications-edit-request-data-step.component.html',
  styleUrl: './summit-modifications-edit-request-data-step.component.scss',
})
export class EditRequestDataComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  ModificationModel: any;

  isDateChanged = false;
  isPlaceChanged = false;
  // controls of the date / place panels: only validated while their checkbox is ticked
  private readonly dateSectionControls = modificationSectionControls(new SharedSummitEventDates(), MODIFICATION_ATTACHMENT_CONTROLS);
  private readonly placeSectionControls = modificationSectionControls(new SharedSummitEventPlace(), MODIFICATION_ATTACHMENT_CONTROLS);
  filesResetOnce = false;
  // fee of the main (parent) request, not of the modification
  FinancialFees?: number;

  @ViewChild('placeRef') placeComp?: SummitModificationPlaceComponent;
  @ViewChild('dateRef') dateComp?: SummitModificationDateComponent;

  // open accordion panel ('0' date, '1' place, '2' attachments), only one is open at a time
  activePanel?: string;
  // length of the accordion open/close animation (PrimeNG default 400ms)
  private readonly panelTransitionMs = 450;

  activatedRoute = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  dialog = inject(MatDialog);
  private destroyRef = inject(DestroyRef);
  private paymentService = inject(SystemSettingsService);
  private systemSettingHelperService = inject(SystemSettingHelperService);
  private cd = inject(ChangeDetectorRef);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;

  private readonly serviceRouteMap: Record<string, SERVICE_TYPE_ENUM> = {
    accompanyingCommercial: SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL,
    conference: SERVICE_TYPE_ENUM.CONFERENCE,
    forum: SERVICE_TYPE_ENUM.FORUM,
    seminar: SERVICE_TYPE_ENUM.SEMINAR,
    accompanyingConsumptive: SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE,
  };

  ngOnInit(): void {
    // business plan is not part of the modification form, never block it
    setRequiredForControls([this.form.get('workplanDocId')], false);
    this.toggleRequiredField();
    this.loadForumModificationFromApi();
    this.loadMainRequestFees();
    this.subscribeToLocationCategoryPermenantChange();
  }

  // same price the main request was charged: local or international "new" fee.
  // accompanying services are always priced as local when created
  loadMainRequestFees() {
    const routeName = this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
    const serviceType = this.serviceRouteMap[routeName];
    if (!serviceType) return;

    const isAccompanying =
      routeName === 'accompanyingCommercial' || routeName === 'accompanyingConsumptive';
    const isLocalEvent = isAccompanying || !!this.ModificationModel?.summitDetails?.isLocalEvent;

    this.paymentService
      .getServicePriceByServiceId(serviceType, isLocalEvent)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (servicePrice) => {
          this.FinancialFees = servicePrice?.new;
          this.cd.markForCheck();
        },
        error: (error) => console.error('Error loading service price', error),
      });
  }

  onModifyDateChange(event: Event) {
    this.isDateChanged = (event.target as HTMLInputElement).checked;
    toggleModificationSection(this.form, 'date', this.dateSectionControls, this.isDateChanged);
    this.toggleRequiredField();
    this.resetFilesOnce();
    this.form.updateValueAndValidity();
  }

  loadForumModificationFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.summitMainData) {
      this.ModificationModel = list.summitMainData;
    } else {
      this.ModificationModel = list?.updateSummitModification ?? null;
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

  // each location type has its own attachments, required once the date or the place is modified
  toggleRequiredField() {
    const isChanged =
      !!this.form.get('isDateChanged')?.value || !!this.form.get('isPlaceChanged')?.value;
    const isPermenant = !!this.form.get('isLocationCategoryPermenant')?.value;

    setRequiredForControls(
      this.getControls(this.attachmentsPermenant),
      isChanged && isPermenant
    );
    setRequiredForControls(
      this.getControls(this.attachmentsNonPermenant),
      isChanged && !isPermenant
    );
    this.form.updateValueAndValidity();
  }
  // the location category is picked inside the place panel, so follow it from here
  subscribeToLocationCategoryPermenantChange() {
    this.form
      .get('isLocationCategoryPermenant')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.toggleRequiredField());
  }
  private resetFiles() {
    this.form.get('bokkEventLocationDocId')?.reset(null);
    this.form.get('generalEventPlanDocId')?.reset(null);
    this.form.get('municipalLicenseDocId')?.reset(null);
    this.form.get('eventLayoutDocId')?.reset(null);
    this.form.get('siteOwnerApprovalDocId')?.reset(null);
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
    const original = this.ModificationModel?.summitDetails;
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
  // siteOwnerApprovalDocId is left out on purpose, it is optional (ان وجد)
  private readonly attachmentsPermenant = ['bokkEventLocationDocId', 'generalEventPlanDocId'];
  private readonly attachmentsNonPermenant = ['municipalLicenseDocId', 'eventLayoutDocId'];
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
