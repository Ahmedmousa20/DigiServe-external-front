import { CommonModule } from '@angular/common';
import { isMeetingScheduleChanged } from '@shared/utils/meeting-modification-changes.util';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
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
import { ForumModificationPlaceComponent } from '@features/pages/summit/forum/forum-modification/steps/forum-modify-place-details/forum-modify-place.component';
import { SummitModificationDateComponent } from '@features/pages/summit/summit-modifications-shared-steps/summit-modification-date-step/summit-modification-date.component';
import { SummitModificationPlaceComponent } from '@features/pages/summit/summit-modifications-shared-steps/summit-modification-place-step/summit-modification-place.component';
import { MeetingModificationPlaceComponent } from '@features/pages/meting/meeting-modifications-shared-steps/meeting-modification-place-step/meeting-modification-place.component';
import { LectureModificationDateComponent } from '../lecture-date-step/lecture-date-modification-step.component';
import { modificationSectionControls, toggleModificationSection } from '@core/utils/modification-section';
import { LectureModificationDate } from '@shared/models/features/meeting/lecture/forms/lecture-modification-date';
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
   LectureModificationDateComponent
 ],
  templateUrl: './lecture-modifications-edit-request-data-step.component.html',
  styleUrl: './lecture-modifications-edit-request-data-step.component.scss',
})
export class LectureModificationsEditRequestDataStepComponent
  implements OnInit, FormWizardStepComponent
{
  form!: FormGroup;
  stepper!: StepperApi;
  ModificationModel: any;

  isDateChanged = false;
  isPlaceChanged = false;
  // controls of the date / place panels: only validated while their checkbox is ticked
  private readonly dateSectionControls = modificationSectionControls(new LectureModificationDate());
  private readonly placeSectionControls = modificationSectionControls(new SharedMeetingEventLocation());
  filesResetOnce = false;
  FinancialFees = PaymentSalaryServicesEnum.FORUM_MODIFICATION_DATE;

  @ViewChild('placeRef') placeComp?: MeetingModificationPlaceComponent;
   @ViewChild('dateRef') dateComp?: LectureModificationDateComponent;


  activatedRoute = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  dialog = inject(MatDialog);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;

  ngOnInit(): void {
    console.log(this.form.value);
    this.loadForumModificationFromApi();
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
    const main = this.activatedRoute.snapshot.data['list']?.meetingMainData;
    const original = main
      ? { ...main.meetingRequestCategoryAndAddressModel, ...main.meetingDate }
      : this.ModificationModel?.meetingRequestDetails;
    if (isDateChecked && original && !isMeetingScheduleChanged(this.form, original)) {
      this.openAlertModal('INFORMATIVE.CHANGE_DATE_OR_TIME');
      return false;
    }
    if(isDateChecked == null ){
    this.form.patchValue({isDateChanged : false})
    }
      if(isPlaceChecked == null ){
    this.form.patchValue({isPlaceChanged : false})
    }
     const placeValid = await (this.placeComp?.beforeNext?.() ?? true);
  const dateValid = await (this.dateComp?.beforeNext?.() ?? true);

  return placeValid && dateValid;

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
