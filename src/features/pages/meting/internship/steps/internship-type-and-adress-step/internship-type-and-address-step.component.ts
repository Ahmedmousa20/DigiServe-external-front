import { Component, inject, Input, OnInit, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { GenericSelectComponent } from '@shared/generic-select/generic-select.component';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { GroupService } from '@core/services/group/group.service';
import { CategoryService } from '@core/services/category/category.service';
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { MatDialog } from '@angular/material/dialog';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { SelectedItemsChipsComponent } from '@shared/components/form-controls/selected-items-chips';
import {
  handleAddValidationRequiredToggle,
  setRequiredForControls,
  setTrimmedRequiredForControls,
} from '@core/utils/general-helper';
import { Subscription } from 'rxjs';
import { MeetingDateComponent } from '@features/pages/meting/shared-steps/meeting-date-step/meeting-date-step.component';
import { FileUploadComponent } from '@shared/file-upload';
import { INTURNSHIP_TYPE_ENUM } from '@core/enums/internship-type';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
interface SelectionConfig {
  formControlName: string;
  options: any[];
  selectedValues: any[];
}
type SelectionConfigKeys = 'targetGroups';
@Component({
  selector: 'app-meeting-type-and-address-step',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    GenericSelectComponent,
    ValidationMessagesComponent,
    MeetingDateComponent,
    CommonModule,
    FormsModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    MultiSelectModule,
    TableModule,
    InputNumberModule,
    TabsModule,
    GenericSelectComponent,
    TranslateModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    DatePipe,
    SelectedItemsChipsComponent,
    FileUploadComponent,
  ],
  templateUrl: './internship-type-and-address-step.component.html',
})
export class InternshipTypeAndAddressStepComponent implements OnInit, FormWizardStepComponent {
  @Input() form!: FormGroup;
  @Input() stepper!: StepperApi;
  @ViewChild('dateRef') dateComp?: MeetingDateComponent;

  daysBeforeStartEvent: number = 0;

  //#region  list of resolver data
  economicSectionData: EconomicSection[] = [];
  groupClassificationData: any[] = [];
  categoryData: any[] = [];
  levelMediaCoverage: any[] = [];
  selectedMediaCoverage: any[] = [];
  country: any[] = [];
  city: any[] = [];

  selectedTargetGroups: string[] = [];
  targetGroupOptions: any[] = [];

  mediaCoverageOptions: any[] = [];
  isTargetGroupOther: boolean = false;

  audienceTypes: any[] = [];

  subscription: Subscription[] = [];

  INTURNSHIP_TYPE_ENUM = INTURNSHIP_TYPE_ENUM;
  internshipTypes: LookupTypeModel[] = [];

  //#endregion

  //#region  Dependencies
  economicSectionService = inject(EconomicSectionService);
  groupService = inject(GroupService);
  categoryService = inject(CategoryService);
  activatedRoute = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  languageService = inject(LanguageService);
  dynamicTranslateService = this.languageService.getPropretyArAndEnDynamic;
  dialog = inject(MatDialog);
  translate = inject(TranslateService);
  systemSettingHelperService = inject(SystemSettingHelperService);

  //#endregion

  ngOnInit(): void {
    // Initialization logic for type and address step
    this.loadEconomicSectionData();
    this.loadAudienceTypes();
    this.loadMediaCoverage();
    this.loadCountry();
    this.loadCity();
    this.loadInternshipTypes();
    this.assignDataOfLookUpToVariables();
    this.onMeetingTargetGroupsSelectionChange();
    this.onInternshipTypeChange();
    this.getTranslationKeyDefinitionToService();
    this.getTranslationKeyDefinitionTitle();
  }
  //#region get information of labels according to service
  private EVENT_LABELS_DEFINITIOIN: Record<string, string> = {
    internship: 'INTERNSHIP.LICENSE_TYPE.RULES_DESCRIPTION',
    workshop: 'WORKSHOP.LICENSE_TYPE.RULES_DESCRIPTION',
    gathering: 'GATHERING.LICENSE_TYPE.RULES_DESCRIPTION',
  };
  private EVENT_LABELS_DEFINITIOIN_TITLE: Record<string, string> = {
    internship: 'INTERNSHIP.LICENSE_TYPE.DEFINITION_TITLE',
    workshop: 'WORKSHOP.LICENSE_TYPE.DEFINITION_TITLE',
    gathering: 'GATHERING.LICENSE_TYPE.DEFINITION_TITLE',
  };
  getTranslationKeyDefinitionToService() {
    const eventType = this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
    return this.EVENT_LABELS_DEFINITIOIN[eventType] || 'DEFAULT.TITLE';
  }
  // for title label
  getTranslationKeyDefinitionTitle() {
    const eventType = this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
    return this.EVENT_LABELS_DEFINITIOIN_TITLE[eventType] || 'DEFAULT.TITLE';
  }
  //#endregion
  //#region Getting data
  getGroupClassification = (EcnomicSectionId: number) => {
    return this.groupService.getGroupingBySectionId(EcnomicSectionId);
  };
  getCategory = (GroupClassificationId: number) => {
    return this.categoryService.getCategoryByGroupId(GroupClassificationId);
  };
  loadEconomicSectionData() {
    this.economicSectionData = this.activatedRoute.snapshot.data['list']?.['ecnomicSection'];
  }
  loadCountry() {
    this.country = [...(this.activatedRoute.snapshot.data['list']?.country || [])];
  }
  loadCity() {
    this.city = [...(this.activatedRoute.snapshot.data['list']?.city || [])];
  }
  loadInternshipTypes() {
    this.internshipTypes = [...(this.activatedRoute.snapshot.data['list']?.internshipTypes || [])];
  }
  loadMediaCoverage() {
    this.levelMediaCoverage = [
      ...(this.activatedRoute.snapshot.data['list']?.levelMediaCoverage || []),
    ];

    if (this.form.get('meetingMediaCoverageLevels')?.value) {
      this.selectedMediaCoverage = this.form.get('meetingMediaCoverageLevels')?.value;
    }
  }
  loadAudienceTypes() {
    this.audienceTypes = this.activatedRoute.snapshot.data['list']?.['audienceTypes'];
  }
  //#endregion

  //#region target group
  otherObj = {
    id: 'other',
    lookupAr: 'اخري',
    lookupEn: 'other',
    value: 'other',
  };

  assignDataOfLookUpToVariables() {
    if (this.targetGroupOptions.length) {
      return;
    }
    this.targetGroupOptions = [...(this.activatedRoute.snapshot.data['list']?.targetGroup || [])];
    this.targetGroupOptions.push(this.otherObj);
  }
  // HANDLE OTHER LOGIC
  onMeetingTargetGroupsSelectionChange() {
    debugger;
    if (this.form?.get('fkActiveParticipantId')?.value == 'other') {
      setTrimmedRequiredForControls([this.form.get('activeParticipantName')], true);
      this.isTargetGroupOther = true;
    } else {
      setTrimmedRequiredForControls([this.form.get('activeParticipantName')], false);
      this.form.get('activeParticipantName')?.setValue(null);
      this.isTargetGroupOther = false;
    }
  }
  //#endregion

  //#region  media coverage
  onChangeMediaCoverage(event: any) {
    this.selectedMediaCoverage = event.value;
    this.form
      .get('meetingMediaCoverageLevels')
      ?.setValue(this.selectedMediaCoverage, { emitEvent: false });
    console.log('Selected:', this.selectedMediaCoverage);
  }
  removeMediaCoverage(item: any) {
    const updated = this.form.value.meetingMediaCoverageLevels.filter((x: any) => x.id !== item.id);
    this.selectedMediaCoverage = updated;
    this.form.get('meetingMediaCoverageLevels')?.setValue(updated, { emitEvent: false });
  }
  //#endregion

  //#region handle change of fkInternshipTypeId (internship types logic)
  onInternshipTypeChange() {
    if (
      this.form.get('fkInternshipTypeId')?.value ==
      INTURNSHIP_TYPE_ENUM.INTURNSHIP_INCLUDING_INSTRUCTOR_AND_ATTENDANCE_CERTIFICATES
    ) {
      setRequiredForControls(
        [
          this.form.get('organizationTechnicalVocationalInternshipDocId')
        ],
        true
      );
    } else {
      setRequiredForControls(
        [
          this.form.get('organizationTechnicalVocationalInternshipDocId'),
        ],
        false
      );
    }
  }
  //#region total attendees

  get totalAttendees(): number {
    if (!this.form) {
      return 0;
    }
    const local = this.form.get('localAttendeesNumber')?.value || 0;
    const international = this.form.get('internationalAttendeesNumber')?.value || 0;
    return local + international;
  }
  //#endregion
  //#region  get control and get property name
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
  //#endregion
  async beforeNext(): Promise<boolean> {
    const dateValid = await (this.dateComp?.beforeNext?.() ?? true);
    return dateValid;
  }
  onDaysBeforeChange(value: number) {
    this.daysBeforeStartEvent = value;
  }
}
