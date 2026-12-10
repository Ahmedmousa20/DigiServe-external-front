import { Component, inject, Inject, Optional } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { ValidationMessagesComponent } from "@shared/validation-message/validation-message.component";
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { saudiDocumentValidator } from '@core/utils/general-helper';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { DOCUMENT_TYPE_IDS, GCC_NATIONALITY_IDS, SAUDI_NATIONALITY_ID } from '@core/enums/DOCUMENT_TYPE_IDS';
import { MAIN_ENUM } from '@core/enums/main-enum';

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
export class AddNewSpeakerComponent {
  declare direction: LAYOUT_DIRECTION_ENUM;
  languageService = inject(LanguageService);
  dialogRef = inject(MatDialogRef);
  fb = inject(FormBuilder);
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

  constructor(@Optional() @Inject(MAT_DIALOG_DATA) public data: any) {
    this.isEditMode = !!data;
  }

  ngOnInit() {
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;

    this.loadDocumentType();
    this.loadNationality();
    this.loadcountriesData();
    this.getValeuesByEnumMain();
  }

  onSubmit(): void {
    if (this.speakerForm.valid) {
      const formValue = this.speakerForm.value;
         const getDisplayName = (obj: any): string => {
           if (!obj) return '';
           return obj.nameAr || obj.nameEn || obj.name || obj.lookupAr || obj.lookupEn || '';
         };
      // Format the data with all mappings done here
      const speakerData = {
        fullNameAr: formValue.fullNameAr,
        fkDocumentTypeId: formValue.fkDocumentTypeId,
        documentType: getDisplayName(formValue.documentType),
        fkNationalityId: formValue.fkNationalityId,
        nationality: getDisplayName(formValue.nationality),
        fkCountryId: formValue.fkCountryId,
        countryName: getDisplayName(formValue.country),
        countryCodeNumber: formValue.countryCodeNumber,
        CountryCodeNumber: formValue.countryCodeNumber,
        phoneNumber: formValue.phoneNumber,
        email: formValue.email,
        documentNumber: formValue.documentNumber,
      };
      this.dialogRef.close(speakerData);
    }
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

  close() {
    this.dialogRef.close();
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.speakerForm.get(name) as FormControl<T>;
  }
}
