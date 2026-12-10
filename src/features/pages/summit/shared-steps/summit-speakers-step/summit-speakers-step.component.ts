import { FileUploadComponent, FileUploadItem, FileUploadResponse } from '@shared/file-upload';
import { FileStatus } from '@shared/file-upload/models/file-upload.models';
import { StepperApi } from './../../../../../shared/components/stepper/stepper.types';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TermsAndConditionsModalComponent } from '@shared/components/shared-components/terms-and-conditions-modal/terms-and-conditions-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { FormWizardStepComponent } from '@shared/components/stepper';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { ActivatedRoute } from '@angular/router';
import { SpeakerService } from '@core/services/speaker/speaker.service';
import { TranslateService } from '@ngx-translate/core';
import { importSpeakerRows, importSpeakerWorkbook } from '@shared/utils/speaker-excel-import.util';
import { SUMMIT_SPEAKER_COLUMNS } from '@shared/models/features/summit/summit-shared-model/summit-speaker-columns';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { FileUploadService } from '@shared/file-upload/services/file-upload.service';
import { LanguageService } from '@core/services/shared/language.service';

interface InternalSpeaker {
  fullNameAr: string;
  fullNameEn: string;
  phone: string;
  id: string;
}

@Component({
  selector: 'app-summit-speakers-step',
  standalone: true,
  imports: [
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
    ReactiveFormsModule,
    TranslateModule,
    ValidationMessagesComponent,
    FileUploadComponent,
  ],
  templateUrl: './summit-speakers-step.component.html',
})
export class SummitSpeakersStepComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  tabValue: string = '0';

  // //#region Internal Speakers (COMMENTED OUT)
  // internalSpeaker: boolean = false;
  // summitInternalSpeaker: any[] = [];
  // internalSpeakerDocNum: string = '';
  // internalSpeakerMobile: string = '';
  // isSpeakerFound: boolean = true;
  // searchTerm: string = '';
  // selectedInternalSpeakers: any[] = [];

  // get filteredInternalSpeakers(): any[] {
  //   if (!this.searchTerm) {
  //     return this.summitInternalSpeaker;
  //   }
  //   const term = this.searchTerm.toLowerCase();
  //   return this.summitInternalSpeaker.filter((speaker) => {
  //     const name = (speaker.speakerNameAr || speaker.speakerDocNumber || '').toLowerCase();
  //     return name.includes(term);
  //   });
  // }
  //#endregion

  //#region External Speakers
  readonly speakerColumns = SUMMIT_SPEAKER_COLUMNS;
  readonly speakerDetailColumns = SUMMIT_SPEAKER_COLUMNS.slice(4);

  externalSpeaker: boolean = false;
  externalSpeakerDocName: string = '';
  externalSpeakerDocId: string = '';
  summitExternalSpeaker: any[] = [];
  selectedExternalSpeakers: any[] = [];
  externalSearchTerm: string = '';

  get filteredExternalSpeakers(): any[] {
    if (!this.externalSearchTerm) {
      return this.summitExternalSpeaker;
    }
    const term = this.externalSearchTerm.toLowerCase();
    return this.summitExternalSpeaker.filter((speaker) => {
      const name = [
        speaker.firstName,
        speaker.secondName,
        speaker.thirdName,
        speaker.lastName,
        speaker.fullName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      const docNum = (speaker.documentNumber || '').toLowerCase();
      const nationality = (speaker.nationality || '').toLowerCase();
      return name.includes(term) || docNum.includes(term) || nationality.includes(term);
    });
  }
  //#endregion

  //#region Participating Countries
  summitParticipatingCountries: any[] = [];
  selectedCountry: any;
  countryData: any[] = [];
  //#endregion
  //#region dependencies
  activatedRoute = inject(ActivatedRoute);
  speakerService = inject(SpeakerService);
  translateService = inject(TranslateService);
  fileUploadService = inject(FileUploadService);
  cd = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);
  systemSettingHelperService = inject(SystemSettingHelperService);
  languageService = inject(LanguageService);
  //#endregion

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  dialog = inject(MatDialog);

  ngOnInit() {
    this.loadInitialData();
    this.patchExternalSpeakersToForm();
    this.setupParticipatingCountriesValidation();
  }

  // The countries list must hold exactly as many countries as the "number of countries" field.
  private setupParticipatingCountriesValidation() {
    const countries = this.form.get('summitParticipatingCountries');
    const count = this.form.get('participatingCountriesCountForSpeakerOrSponsor');
    if (!countries || !count) return;
    // The validator reads a sibling, so it saw no parent when the form was built: re-run it now.
    countries.updateValueAndValidity({ emitEvent: false });
    count.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      countries.updateValueAndValidity();
      this.cd.markForCheck();
    });
  }
  //#region this to patch external speakers because internal speakers were removed in business
  patchExternalSpeakersToForm() {
    this.form.patchValue({ hasExternalSpeakers: true });
  }
  //#endregion
  getControl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  loadInitialData() {
    this.loadCountryData();
    // // Load Internal Speakers (COMMENTED OUT)
    // if (this.form.get('summitInternalSpeaker')?.value) {
    //   this.summitInternalSpeaker = this.form.get('summitInternalSpeaker')?.value;
    // }

    // Load Participating Countries
    if (this.form.get('summitParticipatingCountries')?.value) {
      this.summitParticipatingCountries = this.form.get('summitParticipatingCountries')?.value;
    }
    // // Load internal Speakers (COMMENTED OUT)
    // this.loadInternalSpeakerData();

    // Load external Speakers
    if (this.form.get('summitExternalSpeaker')?.value) {
      this.summitExternalSpeaker = this.form.get('summitExternalSpeaker')?.value;
    }

    if (this.form.get('externalSpeakerDocName')?.value) {
      this.externalSpeakerDocName = this.form.get('externalSpeakerDocName')?.value;
    }

    if (this.form.get('externalSpeakersDocId')?.value) {
      this.externalSpeakerDocId = this.form.get('externalSpeakersDocId')?.value;
    }

    // Load booleans for checkboxes
    // this.internalSpeaker = this.form.get('hasRegisteredAuthoritySpeakers')?.value || false; // COMMENTED OUT
    this.externalSpeaker = this.form.get('hasExternalSpeakers')?.value || false;

    this.reconstructFileUploadState();
  }
  loadCountryData() {
    this.countryData = this.activatedRoute.snapshot.data['list']?.country;
  }
  // loadInternalSpeakerData() { // COMMENTED OUT
  //   if (this.form.get('summitInternalSpeaker')?.value) {
  //     this.summitInternalSpeaker = this.form.get('summitInternalSpeaker')?.value;
  //   }
  // }
  calculateTotalSpeakers(): number {
    const internalFemaleCount = this.form.get('internationalFemaleSpeakersCount')?.value || 0;
    const internalMaleCount = this.form.get('internationalMaleSpeakersCount')?.value || 0;
    const localFemaleCount = this.form.get('localFemaleSpeakersCount')?.value || 0;
    const localMaleCount = this.form.get('localMaleSpeakersCount')?.value || 0;

    return internalFemaleCount + internalMaleCount + localFemaleCount + localMaleCount;
  }
  // To store the reconstructed file metadata for the app-file-upload
  uploadedFiles: FileUploadItem[] = [];

  reconstructFileUploadState() {
    if (this.externalSpeakerDocName && this.externalSpeakerDocId) {
      this.uploadedFiles = [
        {
          id: this.externalSpeakerDocId, // Using docId as unique key
          file: null as any,
          name: this.externalSpeakerDocName,
          size: 0,
          sizeFormatted: 'Uploaded',
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // Defaulting to XLSX
          status: FileStatus.SUCCESS,
          progress: 100,
          attachmentId: this.externalSpeakerDocId,
        },
      ];
    } else {
      this.uploadedFiles = [];
    }
  }

  //#region Participating Countries Logic
  addCountry() {
    if (!this.selectedCountry) return;
    const exists = this.summitParticipatingCountries.some(
      (country) => country.id === this.selectedCountry.id
    );

    if (exists) {
      this.openAlertModal('SUMMIT.COUNTRY_ALREADY_ADDED');
      this.selectedCountry = null;
      return;
    }
    this.summitParticipatingCountries.push(this.selectedCountry);
    this.form.patchValue({
      summitParticipatingCountries: this.summitParticipatingCountries,
    });

    this.selectedCountry = null;
  }

  deleteCountry(index: number) {
    this.summitParticipatingCountries.splice(index, 1);
    this.form.patchValue({ summitParticipatingCountries: this.summitParticipatingCountries });
  }
  //#endregion

  // //#region Internal Speakers Logic (COMMENTED OUT)
  // addInternalSpeaker(data: InternalSpeaker) {
  //   const newSpeaker = {
  //     speakerNameEn: data.fullNameEn,
  //     speakerNameAr: data.fullNameAr,
  //     phone: data.phone,
  //     fkSpeakerId: data.id,
  //   };
  //   this.summitInternalSpeaker.push(newSpeaker);
  //   this.form.patchValue({ summitInternalSpeaker: this.summitInternalSpeaker });
  //   // Clear inputs
  //   this.internalSpeakerDocNum = '';
  //   this.internalSpeakerMobile = '';
  // }

  // deleteInternalSpeaker(speaker: any) {
  //   const index = this.summitInternalSpeaker.indexOf(speaker);
  //   if (index !== -1) {
  //     this.summitInternalSpeaker.splice(index, 1);
  //     this.form.patchValue({ summitInternalSpeaker: this.summitInternalSpeaker });
  //   }
  // }

  // deleteAllInternalSpeakers() {
  //   this.summitInternalSpeaker = [];
  //   this.selectedInternalSpeakers = [];
  //   this.form.patchValue({ summitInternalSpeaker: [] });
  // }

  // deleteSelectedInternalSpeakers() {
  //   this.summitInternalSpeaker = this.summitInternalSpeaker.filter(
  //     (speaker) => !this.selectedInternalSpeakers.includes(speaker)
  //   );
  //   this.selectedInternalSpeakers = [];
  //   this.form.patchValue({ summitInternalSpeaker: this.summitInternalSpeaker });
  // }

  // toggleInternalSpeakerSelection(speaker: any) {
  //   const index = this.selectedInternalSpeakers.indexOf(speaker);
  //   if (index === -1) {
  //     this.selectedInternalSpeakers.push(speaker);
  //   } else {
  //     this.selectedInternalSpeakers.splice(index, 1);
  //   }
  // }

  // isInternalSpeakerSelected(speaker: any): boolean {
  //   return this.selectedInternalSpeakers.includes(speaker);
  // }

  // toggleAllInternalSpeakers(event: any) {
  //   if (event.target.checked) {
  //     this.selectedInternalSpeakers = [...this.filteredInternalSpeakers];
  //   } else {
  //     this.selectedInternalSpeakers = [];
  //   }
  // }

  // get allInternalSelected(): boolean {
  //   return this.filteredInternalSpeakers.length > 0 && this.selectedInternalSpeakers.length === this.filteredInternalSpeakers.length;
  // }

  // searchSpeaker(): void {
  //   if (!this.internalSpeakerDocNum || !this.internalSpeakerMobile) return;
  //   this.speakerService
  //     .searchSpeaker(this.internalSpeakerMobile, this.internalSpeakerDocNum)
  //     .subscribe({
  //       next: (data: InternalSpeaker) => {
  //         if (data !== null) {
  //           this.isSpeakerFound = true;
  //           this.addInternalSpeaker(data);
  //         } else {
  //           this.isSpeakerFound = false;
  //         }
  //         this.cd.markForCheck();
  //       },
  //       error: () => {
  //         this.isSpeakerFound = false;
  //       },
  //     });
  // }

  // // Toggle handlers for checkboxes
  // onInternalSpeakerChange() {
  //   this.form.patchValue({ hasRegisteredAuthoritySpeakers: this.internalSpeaker });
  // }

  onExternalSpeakerChange() {
    this.form.patchValue({ hasExternalSpeakers: this.externalSpeaker });
  }
  //#endregion

  //#region External Speakers / File Upload
  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    this.externalSpeakerDocName = event.file.name;
    this.externalSpeakerDocId = event.file.attachmentId || '';

    this.form.patchValue({
      externalSpeakersDocId: this.externalSpeakerDocId,
    });

    if (event.file.file) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const speakers = importSpeakerWorkbook(reader.result as ArrayBuffer);
          this.summitExternalSpeaker.push(...speakers);
          this.form.patchValue({ summitExternalSpeaker: this.summitExternalSpeaker });
        } catch {
          this.openAlertModal('SUMMIT.IMPORT_ERROR_TITLE');
        }
        this.cd.markForCheck();
      };
      reader.onerror = () => this.openAlertModal('SUMMIT.IMPORT_ERROR_TITLE');
      reader.readAsArrayBuffer(event.file.file);
    }
  }

  downloadTemplate(): void {
    const link = document.createElement('a');
    link.href = 'assets/templates/approved-speakers-template.xlsx';
    link.download = 'جدول المتحدثين المعتمد.xlsx';
    link.click();
  }

  processExcelData(data: Record<string, unknown>[]): void {
    this.summitExternalSpeaker.push(...importSpeakerRows(data));
    this.form.patchValue({ summitExternalSpeaker: this.summitExternalSpeaker });
  }

  deleteExternalSpeaker(index: number): void {
    this.summitExternalSpeaker.splice(index, 1);
    this.form.patchValue({ summitExternalSpeaker: this.summitExternalSpeaker });
  }

  deleteAllExternalSpeakers(): void {
    if (this.externalSpeakerDocId) {
      this.fileUploadService.remove(this.externalSpeakerDocId).subscribe({
        next: () => {
          console.log('File removed from server');
        },
        error: (err) => {
          console.error('Failed to remove file from server', err);
        },
      });
    }
    this.summitExternalSpeaker = [];
    this.selectedExternalSpeakers = [];
    this.uploadedFiles = [];
    this.externalSpeakerDocId = '';
    this.externalSpeakerDocName = '';
    this.form.patchValue({
      summitExternalSpeaker: [],
      externalSpeakersDocId: '',
    });
  }

  deleteSelectedExternalSpeakers(): void {
    this.summitExternalSpeaker = this.summitExternalSpeaker.filter(
      (speaker) => !this.selectedExternalSpeakers.includes(speaker)
    );
    this.selectedExternalSpeakers = [];
    this.form.patchValue({ summitExternalSpeaker: this.summitExternalSpeaker });
  }

  toggleExternalSpeakerSelection(speaker: any): void {
    const index = this.selectedExternalSpeakers.indexOf(speaker);
    if (index === -1) {
      this.selectedExternalSpeakers.push(speaker);
    } else {
      this.selectedExternalSpeakers.splice(index, 1);
    }
  }

  isExternalSpeakerSelected(speaker: any): boolean {
    return this.selectedExternalSpeakers.includes(speaker);
  }

  toggleAllExternalSpeakers(event: any): void {
    if (event.target.checked) {
      this.selectedExternalSpeakers = [...this.filteredExternalSpeakers];
    } else {
      this.selectedExternalSpeakers = [];
    }
  }

  get allExternalSelected(): boolean {
    return (
      this.filteredExternalSpeakers.length > 0 &&
      this.selectedExternalSpeakers.length === this.filteredExternalSpeakers.length
    );
  }

  onExternalFileRemoved(event: any): void {
    this.externalSpeakerDocName = '';
    this.externalSpeakerDocId = '';
    this.summitExternalSpeaker = [];
    this.form.patchValue({
      externalSpeakersDocId: '',
      summitExternalSpeaker: [],
    });
  }
  //#endregion

  openTermsAndConditionsModal(): void {
    const dialogRef = this.dialog.open(TermsAndConditionsModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }

  openAlertModal(messageKey: string): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'VALIDATION.CANNOT_COMPLETE_REQUEST',
        message: messageKey,
      },
    });
  }
  // Countries count mismatch is shown under the Country dropdown (lengthMatchesSibling), not in a popup.
  // Re-checked here in case the step form was validated before this component wired its listener.
  validateParticipatingCountries(): boolean {
    const countries = this.form.get('summitParticipatingCountries');
    if (!countries) return true;
    countries.updateValueAndValidity();
    if (countries.invalid) {
      countries.markAsTouched();
      this.cd.markForCheck();
      return false;
    }
    return true;
  }
  async beforeNext(): Promise<boolean> {
    // // Internal speaker check (COMMENTED OUT)
    // if (this.internalSpeaker && this.summitInternalSpeaker.length == 0) {
    //   this.openAlertModal(this.translateService.instant('SUMMIT.MIN_SPEAKERS_REQUIRED_INTERNAL'));
    //   return false;
    // }

    if (this.summitExternalSpeaker.length == 0) {
      this.openAlertModal(this.translateService.instant('SUMMIT.MIN_SPEAKERS_REQUIRED'));
      return false;
    }
    // debugger;
    // if (!this.externalSpeaker) {
    //   this.openAlertModal(this.translateService.instant('SUMMIT.MIN_SPEAKERS_REQUIRED'));
    //   return false;
    // }
    // validate country must be 3 item
    const systemSettings = this.systemSettingHelperService.getExistingRouteName(
      this.activatedRoute
    );

    // if(this?.summitParticipatingCountries?.length < 3){
    //   this.openAlertModal(this.translateService.instant('SUMMIT.MAX_PARTICIPATING_COUNTRIES'));
    //   return false;
    // }
    if (!this.validateParticipatingCountries()) return false;

    return true;
  }

  isCurrentLanguageEnglish(): boolean {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
}
