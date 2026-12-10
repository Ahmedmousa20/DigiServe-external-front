import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  Input,
  input,
  OnInit,
  ViewChild,
} from '@angular/core';
import { findFirstInvalidField, focusFirstInvalidField } from '@core/utils/focus-first-invalid-field';
import { isMeetingDateChanged, isMeetingPlaceChanged } from './meeting-modification-changes';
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

import { FileUploadComponent } from '@shared/file-upload';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { setRequiredForControls } from '@core/utils/general-helper';
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { ForumModificationPlaceComponent } from '@features/pages/summit/forum/forum-modification/steps/forum-modify-place-details/forum-modify-place.component';
import { SummitModificationDateComponent } from '@features/pages/summit/summit-modifications-shared-steps/summit-modification-date-step/summit-modification-date.component';
import { SummitModificationPlaceComponent } from '@features/pages/summit/summit-modifications-shared-steps/summit-modification-place-step/summit-modification-place.component';
import { MeetingModificationPlaceComponent } from '../meeting-modification-place-step/meeting-modification-place.component';
import { MeetingModificationDateComponent } from '../meeting-modification-date-step/meeting-modification-date.component';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { modificationSectionControls, toggleModificationSection } from '@core/utils/modification-section';
import { SharedMeetingEventDates } from '@shared/models/features/meeting/meeting-shared-models/meeting-shared-date';
import { SharedMeetingEventLocation } from '@shared/models/features/meeting/meeting-shared-models/meeting-shared-event-location';

interface type {
  name: string;
  value: 'دائم' | 'مؤقت';
}
@Component({
  selector: 'app-meeting-modifications-edit-request-data-step',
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
    MeetingModificationPlaceComponent,
    MeetingModificationDateComponent,
  ],
  templateUrl: './meeting-modifications-edit-request-data-step.component.html',
  styleUrl: './meeting-modifications-edit-request-data-step.component.scss',
})
export class MeetingModificationsEditRequestDataStepComponent
  implements OnInit, FormWizardStepComponent
{
  form!: FormGroup;
  stepper!: StepperApi;
  ModificationModel: any;

  isDateChanged = false;
  isPlaceChanged = false;
  // controls of the date / place panels: only validated while their checkbox is ticked
  private readonly dateSectionControls = modificationSectionControls(new SharedMeetingEventDates());
  private readonly placeSectionControls = modificationSectionControls(new SharedMeetingEventLocation());
  filesResetOnce = false;
  get FinancialFees() {
    // const fkServiceId = this.ModificationModel?.meetingRequestDetails?.fkServiceId;
    // if (
    //   fkServiceId === SERVICE_TYPE_ENUM.WORKSHOP ||
    //   fkServiceId === SERVICE_TYPE_ENUM.INTERNSHIP ||
    //   fkServiceId === SERVICE_TYPE_ENUM.GATHERING ||
    //   fkServiceId === SERVICE_TYPE_ENUM.LECTURE
    // ) {
    //   return 0;
    // }

    return SERVICE_FEES_ENUM.WORKSHOP;
  }
  @Input() fkServiceId!: number;
  @ViewChild('placeRef') placeComp?: MeetingModificationPlaceComponent;
  @ViewChild('dateRef') dateComp?: MeetingModificationDateComponent;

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
    this.loadForumModificationFromApi();
    this.checkIfDateChanged();
  }

  onModifyDateChange(event: Event) {
    this.isDateChanged = (event.target as HTMLInputElement).checked;
    toggleModificationSection(this.form, 'date', this.dateSectionControls, this.isDateChanged);
    this.form.updateValueAndValidity();
  }

  loadForumModificationFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.meetingMainData) {
      this.ModificationModel = list.meetingMainData;
    } else {
      this.ModificationModel = list?.updateMeetingModification ?? null;
    }
  }

  // The licensed meeting, with the form's own keys. When the modification is created the request's
  // date and place sections hold it; a modification returned for completion only has
  // meetingRequestDetails (no halls there, so a place change can not be ruled out then).
  private get licensedMeeting(): any {
    const main = this.activatedRoute.snapshot.data['list']?.meetingMainData;
    if (main?.meetingDate || main?.meetingRequestCategoryAndAddressModel || main?.meetingHostPlaceModel) {
      return {
        ...main.meetingRequestCategoryAndAddressModel,
        ...main.meetingDate,
        ...main.meetingHostPlaceModel,
      };
    }
    return this.ModificationModel?.meetingRequestDetails;
  }

  onModifyPlaceChange(event: Event) {
    this.isPlaceChanged = (event.target as HTMLInputElement).checked;
    toggleModificationSection(this.form, 'place', this.placeSectionControls, this.isPlaceChanged);
    this.form.updateValueAndValidity();
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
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
  async beforeNext(): Promise<boolean> {
    const isDateChecked = this.form.get('isDateChanged')?.value;
    const isPlaceChecked = this.form.get('isPlaceChanged')?.value;

    if (!isDateChecked && !isPlaceChecked) {
      this.openAlertModal('INFORMATIVE.CHOOSE_LOCATION_OR_DATE');
      return false;
    }

    // a ticked modification must really change something compared to the licensed event
    const original = this.licensedMeeting;
    if (isDateChecked && original && !isMeetingDateChanged(this.form, original)) {
      this.openAlertModal('INFORMATIVE.CHANGE_DATE_OR_TIME');
      return false;
    }
    if (original && isPlaceChecked && !isMeetingPlaceChanged(this.form, original)) {
      this.openAlertModal('INFORMATIVE.CHOOSE_LOCATION_OR_DATE');
      return false;
    }
    if (isDateChecked == null) {
      this.form.patchValue({ isDateChanged: false });
    }
    if (isPlaceChecked == null) {
      this.form.patchValue({ isPlaceChanged: false });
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
    'neighborhood',
    'street',
  ];
  private getControls(names: string[]) {
    return names.map((name) => this.form.get(name)).filter((ctrl) => !!ctrl);
  }

  checkIfDateChanged() {
 this.form.get('isDateChanged')?.valueChanges.subscribe((isDateChanged) =>{
  if(!isDateChanged){
    setRequiredForControls(
      [this.form.get('dueDateGregorian'), this.form.get('issueDateGregorian')],
      false
    );
  } else{
    setRequiredForControls(
      [this.form.get('dueDateGregorian'), this.form.get('issueDateGregorian')],
      true
    );
  }
 })
  // if( this.form?.value.isDateChanged == true){
  //      setRequiredForControls(
  //        [this.form.get('dueDateGregorian'), this.form.get('issueDateGregorian')],
  //        true
  //      );
  //   }else(
  //     setRequiredForControls(
  //       [this.form.get('dueDateGregorian'), this.form.get('issueDateGregorian')],
  //       false
  //     )
  //   )



  }
  private readonly dateControls = [
    'issueDateGregorian',
    'dueDateGregorian',
  ];

  attendance: any[] = [];
  types: type[] | undefined;
  selectedType: type | undefined;
  showDetails = true;

  get isPermanent(): boolean {
    return this.selectedType?.value === 'دائم';
  }
}
