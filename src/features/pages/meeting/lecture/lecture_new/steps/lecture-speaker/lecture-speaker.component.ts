import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { AddNewSpeakerComponent } from './add-new-speaker/add-new-speaker.component';
import { FormWizardStepComponent, GuardResult, StepperApi } from '@shared/components/stepper';
import { LectureService } from '@core/services/Lecture/lecture.service';
import { TranslateModule } from '@ngx-translate/core';
import { SpeakerService } from '@core/services/speaker/speaker.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-lecture-speaker',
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
    TranslateModule,
  ],
  templateUrl: './lecture-speaker.component.html',
  styleUrl: './lecture-speaker.component.scss',
})
export class LectureSpeakerComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup<any>;
  stepper!: StepperApi;
  ngOnInit(): void {
    this.initRouteMode();
    console.log(this.form);
    debugger
    if (this.form.get('fullNameAr')?.value) {
      this.isExternalSpeaker = this.form.value.isExternalSpeaker;
      if (this.isExternalSpeaker) {
        this.speakerDataFromManual = this.normalizeSpeakerData(this.form.value);
        this.patchSpeakerToForm();
      }
      else {
        this.speakerDataFromSearch = this.form.value;
        this.patchSpeakerToForm();
      }

    }
  }


  isExternalSpeaker: boolean = false;
  dialog = inject(MatDialog);
  lectureService = inject(LectureService);
  speakerService = inject(SpeakerService);
  cd = inject(ChangeDetectorRef);
  route = inject(ActivatedRoute);
  router = inject(Router);

  isInsideKingdom: boolean = true;
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  // Speaker search properties
  searchPhone: string = '';
  searchSSN: string = '';
  speakerDataFromSearch: any = null;
  speakerDataFromManual: any = null;
  speakerNotFound: boolean = false;
  mode: 'create' | 'edit' | 'draft' | 'clone' | null = null;

  private initRouteMode(): void {
    // Get the full path
    const path = this.route.snapshot.routeConfig?.path ?? '';

    // Get ID from params
    // Determine mode from path
    if (path.includes('create')) {
      this.mode = 'create';
    } else if (path.includes('edit')) {
      this.mode = 'edit';
    } else if (path.includes('draft')) {
      this.mode = 'draft';
    } else if (path.includes('clone')) {
      this.mode = 'clone';
    }
    if (this.mode === 'edit' || this.mode === 'clone' || this.mode === 'draft') {
      this.isExternalSpeaker = this.form.value.isExternalSpeaker;
      if (this.isExternalSpeaker) {
        this.speakerDataFromManual = this.normalizeSpeakerData(this.form.value);
      } else {
        this.speakerDataFromSearch = this.form.value;
      }
      this.cd.markForCheck();
    }
  }
  openAddNewSpeakerModal(): void {
    const dialogRef = this.dialog.open(AddNewSpeakerComponent as any, this.dialogSize);

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log('Received speaker data from modal:', result);
        this.speakerDataFromManual = this.normalizeSpeakerData(result);
        this.speakerDataFromSearch = null;
        this.isExternalSpeaker = true;
        this.patchSpeakerToForm(); 
        this.cd.markForCheck();
      }
    });
  }

  searchSpeaker(): void {
    if (!this.searchPhone || !this.searchSSN) return;
    this.speakerService.searchSpeaker(this.searchPhone, this.searchSSN).subscribe({
      next: (data) => {
        if (data) {
          this.speakerDataFromSearch = data;
          this.speakerNotFound = false;
          this.speakerDataFromManual = null;
          this.isExternalSpeaker = false;

          this.patchSpeakerToForm(); // 👈 هنا السحر
        } else {
          this.speakerDataFromSearch = null;
          this.speakerNotFound = true;
        }
        this.cd.markForCheck();
      },
      error: () => {
        this.speakerDataFromSearch = null;
        this.speakerNotFound = true;
      },
    });
  }

  public patchSpeakerToForm() {
    if (!this.form) return;

    if (!this.isExternalSpeaker && this.speakerDataFromSearch) {
      // 👈 متحدث من الهيئة
      this.form.patchValue(
        {
          internalSpeakerId: this.speakerDataFromSearch.id,
          isExternalSpeaker: false,
          fullNameAr: '',
          fkDocumentTypeId: 0,
          fkNationalityId: 0,
          fkCountryId: 0,
          countryCodeNumber: '',
          phoneNumber: '',
          email: '',
          documentNumber: '',
        },
        { emitEvent: false }
      );
    } else if (this.isExternalSpeaker && this.speakerDataFromManual) {
      // 👈 متحدث خارجي
      this.form.patchValue(
        {
          internalSpeakerId: null,
          isExternalSpeaker: true,
          fullNameAr: this.speakerDataFromManual.fullNameAr,
          fkNationalityId: this.speakerDataFromManual.fkNationalityId,
          fkCountryId: this.speakerDataFromManual.fkCountryId,
          fkDocumentTypeId: this.speakerDataFromManual.fkDocumentTypeId,
          documentNumber: this.speakerDataFromManual.documentNumber,
          countryCodeNumber: this.speakerDataFromManual.countryCodeNumber,
          phoneNumber: this.speakerDataFromManual.phoneNumber,
          email: this.speakerDataFromManual.email,
          documentType: this.speakerDataFromManual.documentType,
          countryName: this.speakerDataFromManual.countryName,
          nationality: this.speakerDataFromManual.nationality,
        },
        { emitEvent: false }
      );
    }

    this.form.get('speaker')?.markAsDirty();
    this.form.get('speaker')?.markAsTouched();
    this.cd.markForCheck();
  }

  /**
   * Edit speaker - Opens modal with existing data for external speaker
   */
  editSpeaker(): void {
    if (this.isExternalSpeaker && this.speakerDataFromManual) {
      console.log('Opening edit modal with data:', this.speakerDataFromManual);
      // Open modal with existing data
      const dialogRef = this.dialog.open(AddNewSpeakerComponent as any, {
        ...this.dialogSize,
        data: this.speakerDataFromManual, // Pass existing data to modal
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          console.log('Received updated speaker data from edit modal:', result);
          this.speakerDataFromManual = this.normalizeSpeakerData(result);
          this.patchSpeakerToForm();
          this.cd.markForCheck();
        }
      });
    }
  }

  /**
   * Delete speaker - Clears speaker data and resets form
   */
  deleteSpeaker(): void {
    // Clear speaker data
    this.speakerDataFromManual = null;
    this.speakerDataFromSearch = null;
    this.speakerNotFound = false;

    // Clear search fields
    this.searchPhone = '';
    this.searchSSN = '';

    // Reset form values
    if (this.form) {
      this.form.patchValue(
        {
          internalSpeakerId: null,
          isExternalSpeaker: true,
          fullNameAr: '',
          fkDocumentTypeId: null,
          fkNationalityId: null,
          fkCountryId: null,
          countryCodeNumber: '',
          phoneNumber: '',
          email: '',
          documentNumber: '',
        },
        { emitEvent: false }
      );

      this.form.markAsPristine();
      this.form.markAsUntouched();
    }

    this.cd.markForCheck();
  }

  /**
   * Normalize speaker data to ensure lookup fields are strings, not objects
   */
  private normalizeSpeakerData(data: any): any {
    debugger;
    const getNameFromObject = (obj: any): string => {
      if (!obj) return '';
      if (typeof obj === 'string') return obj;
      return obj.lookupAr || obj.lookupEn || obj.name || obj.arName || obj.enName || '';
    };

    const normalized = {
      ...data,
      documentType: getNameFromObject(data.documentType),
      nationality: getNameFromObject(data.nationality),
      countryName: getNameFromObject(data.countryName),
    };

    console.log('Normalized speaker data:', {
      original: {
        documentType: data.documentType,
        nationality: data.nationality,
        countryName: data.countryName,
      },
      normalized: {
        documentType: normalized.documentType,
        nationality: normalized.nationality,
        countryName: normalized.countryName,
      },
    });

    return normalized;
  }
}
