import { Component, inject, Inject, OnInit, Optional } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LAYOUT_DIRECTION_ENUM } from '@/enums/layout-direction-enum';
import { LanguageService } from '@/services/shared/language.service';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { DialogRef } from '@angular/cdk/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { SpeakerService } from '@core/services/speaker/speaker.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { saudiDocumentValidator } from '@core/utils/general-helper';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import {
  DOCUMENT_TYPE_IDS,
  GCC_NATIONALITY_IDS,
  SAUDI_NATIONALITY_ID,
} from '@core/enums/DOCUMENT_TYPE_IDS';
import { MAIN_ENUM } from '@core/enums/main-enum';
import { BasePopupComponent } from '@core/abstracts/base-components/base-popup/base-popup.component';
import { Lecture } from '@shared/models/features/meeting/lecture/lecture';
import { LectureService } from '@core/services/features/meeting/lecture.service';
import { AlertService } from '@core/services/shared/alert.service';
import { ViewModeEnum } from '@core/enums/view-mode-enum';
import { ICON_MAIN_SERVICE_ENUM } from '@core/enums/icon-main-service-enum';
import { Observable } from 'rxjs';
import { LectureSpeaker } from '@shared/models/features/meeting/lecture/forms/lecture-speaker';
import { log } from 'node:console';

@Component({
  selector: 'app-add-new-speaker',
  imports: [
    FormsModule,
    InputTextModule,
    ReactiveFormsModule,
    CommonModule,
    TabsModule,
    TableModule,
    PaginatorModule,
    DatePickerModule,
    FormsModule,
    Select,
    ValidationMessagesComponent,
    TranslateModule,
  ],
  templateUrl: './add-new-speaker.component.html',
  styleUrl: './add-new-speaker.component.scss',
})
export class AddNewSpeakerComponent extends BasePopupComponent<Lecture> implements OnInit {
  declare model: Lecture;
  declare form: FormGroup;
  alertService = inject(AlertService);
  service = inject(LectureService);
  fb = inject(FormBuilder);
  termsAndCondition: Lecture[] | undefined = [];
  isCreateMode = false;
  declare viewMode: ViewModeEnum;
  ICON_MAIN_SERVICE_ENUM = ICON_MAIN_SERVICE_ENUM;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    super();
  }
  declare direction: LAYOUT_DIRECTION_ENUM;
  translateService = inject(TranslateService);
  speakerService = inject(SpeakerService);
  lookupService = inject(RegionService);
  EnumValueService = inject(EnumValueService);

  speakerForm!: FormGroup;
  documentTypeData: any[] = [];
  nationalityData: any[] = [];
  countriesData: any[] = [];
  filteredDocumentTypes: any[] = [];
  isEditMode: boolean = false;

  selectedNationality: any;
  selectedCountry: any;
  selectedDocumentType: any;

  countryCodeNumber = [
    { label: '+966 السعودية', value: '+966' },
    { label: '+20 مصر', value: '+20' },
    { label: '+971 الإمارات', value: '+971' },
    { label: '+965 الكويت', value: '+965' },
    { label: '+974 قطر', value: '+974' },
    { label: '+973 البحرين', value: '+973' },
    { label: '+968 عمان', value: '+968' },
    { label: '+962 الأردن', value: '+962' },
    { label: '+961 لبنان', value: '+961' },
  ];
  isDocumentTypeDisabled: boolean = false;

  override ngOnInit() {
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;

    this.loadDocumentType();
    this.loadNationality();
    this.loadcountriesData();
    // this.getValeuesByEnumMain();
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ARABIC
        ? LAYOUT_DIRECTION_ENUM.RTL
        : LAYOUT_DIRECTION_ENUM.LTR;
    this.initPopup();
    this.buildForm();
    this.listenToSave();
  }

  override prepareModel(model: Lecture, form: FormGroup): Lecture {
    model.meetingHostExternalSpeakerModel = Object.assign(
      model.meetingHostExternalSpeakerModel,
      form.value
    );

    return model;
  }

  override initPopup() {
    this.model = this.data.model;
    this.viewMode = this.data.viewMode;
    this.isCreateMode = this.viewMode == ViewModeEnum.CREATE;
  }

  override buildForm() {
    if (!this.model.meetingHostExternalSpeakerModel) {
      this.model.meetingHostExternalSpeakerModel = new LectureSpeaker();
    }
    this.form = this.fb.group(this.model.meetingHostExternalSpeakerModel.buildForm());
    if (!this.isCreateMode) {
      this.form.patchValue(this.model);
      // this.form = this.fb.group(this.model.buildForm());
    }
  }

  beforeSave(model: Lecture, form: FormGroup) {
    // manipulation before save
    return form.valid;
  }

  loadDocumentType() {
    this.loadLookup('documentTypeData', LOOKUP_TYPE_ENUM.DOCUMENT_TYPE);
  }

  getValeuesByEnumMain() {
    this.EnumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.DOCUMENT_TYPE_ENUM).subscribe(
      (res) => {
        this.documentTypeData = res;
        this.filteredDocumentTypes = [...res];
        console.log(res);
      }
    );
  }
  loadNationality() {
    this.loadLookup('nationalityData', LOOKUP_TYPE_ENUM.NATIONALITY);
  }
  loadcountriesData() {
    this.loadLookup('countriesData', LOOKUP_TYPE_ENUM.COUNTRY);
  }
  loadLookup(
    target: 'countriesData' | 'documentTypeData' | 'nationalityData',
    lookupId: LOOKUP_TYPE_ENUM
  ) {
    this.lookupService.getLookupTypeId(lookupId).subscribe({
      next: (res: any) => {
        (this as any)[target] = res;
      },
      error: (err) => {
        console.error(`Error loading ${target}:`, err);
      },
    });
  }

  override close() {
    this.dialogRef.close();
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  override saveFail(error: Error): void {
    // logic after error if there
  }
  addSpeaker() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    debugger;
    const speakerModel = this.model.meetingHostExternalSpeakerModel;
    Object.assign(speakerModel, this.form.value);
    this.dialogRef.close(speakerModel);
  }
  afterSave() {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }

  //#region handle ar and en of select
  onNationalityChange(event: any) {
    const fullObj = event.option;
    this.selectedNationality = this.nationalityData.find((x) => x.id === event.value);
    this.form.patchValue({ nationalityAr: this.selectedNationality.lookupAr });
  }
  onDocumentTypeChange(event: any) {
    debugger;
    this.selectedDocumentType = this.documentTypeData.find((x) => x.id === event.value);
    this.form.patchValue({ documentTypeEn: this.selectedDocumentType.lookupEn });
    this.form.patchValue({ documentTypeAr: this.selectedDocumentType.lookupAr });
  }
  onCountryChange(event: any) {
    this.selectedCountry = this.countriesData.find((x) => x.id === event.value);
    this.form.patchValue({ countryName: this.selectedCountry.lookupAr });
  }

  //#endregion
}
