import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';

import { AddNewSpeakerComponent } from './add-new-speaker/add-new-speaker.component';
import { FormWizardStepComponent, GuardResult, StepperApi } from '@shared/components/stepper';

import { SpeakerService } from '@core/services/speaker/speaker.service';

import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { BaseListComponent } from '@core/abstracts/base-components/base-list/base-list.component';
import { Lecture } from '@shared/models/features/meeting/lecture/lecture';
import { ViewModeEnum } from '@core/enums/view-mode-enum';
import { LectureService } from '@core/services/features/meeting/lecture.service';
import { LectureSpeaker } from '@shared/models/features/meeting/lecture/forms/lecture-speaker';
import { setRequiredForControls } from '@core/utils/general-helper';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { LanguageService } from '@core/services/shared/language.service';

interface LectureSpeakerFilter {}
interface SpeakerData {
  fullNameAr?: string;
  fkNationalityId?: number;
  fkDocumentTypeId?: number;
  fkCountryId?: number;
  documentNumber?: string;
  documentTypeAr?: string;
  documentTypeEn?: string;
  documentType?: string;
  countryCodeNumber?: string;
  nationality?: string;
  nationalityAr?: string;
  nationalityEn?: string;
  countryName?: string;
  phoneNumber?: string;
  email?: string;
  internalSpeakerId?: number;
  isExternalSpeaker?: boolean;
  // will deleted in interceptor
  speakerDataExtrnal: any;
}

@Component({
  selector: 'app-lecture-speaker',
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
    TranslateModule,
    ReactiveFormsModule,
  ],
  templateUrl: './lecture-speaker.component.html',
  styleUrl: './lecture-speaker.component.scss',
})
export class MeetingLectureSpeakerComponent
  extends BaseListComponent<Lecture, AddNewSpeakerComponent, LectureService, LectureSpeakerFilter>
  implements OnInit, FormWizardStepComponent
{
  /** Stepper form */
  form!: FormGroup<any>;
  stepper!: StepperApi;
  lecture!: Lecture;
  filterModel!: LectureSpeakerFilter;

  /** injections */
  dialog = inject(MatDialog);
  speakerService = inject(SpeakerService);
  cd = inject(ChangeDetectorRef);
  route = inject(ActivatedRoute);
  router = inject(Router);
  lectureService = inject(LectureService);
  languageService = inject(LanguageService);
  getPropretyArAndEnDynamic = this.languageService.getPropretyArAndEnDynamic;


  /** speaker state */
  isExternalSpeaker = true;
  isInsideKingdom = true;
  externalSpeakerModel!: any;

  /** dialog config */
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  /** search fields */
  searchPhone = '';
  searchSSN = '';

  /** data holders */
  speakerDataFromSearch: any = null;
  speakerDataFromManual: any = null;

  speakerNotFound = false;

  // override BaseListComponent methods
  override get service() {
    return this.lectureService;
  }

  override initListComponent(): void {
    // A failed submit marks this form as touched and then opens this step, which runs this init.
    // The toggle below clears the other speaker type and resets "touched", which would hide the
    // "speaker required" message the user was sent here to see, so keep the state it came in with.
    const wasTouched = this.form.touched;
    this.onChangeSpeakerToggle();
    this.initialExtrnalSpakers();
    this.makeExternalSpeakerTrue();
    if (wasTouched) this.form.markAllAsTouched();
  }
  protected override getBreadcrumbKeys() {
    return [];
  }

  override openDialog(model: Lecture): void {
    const viewMode = model.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE;
    const lookups = { lecture: this.lecture };
    this.openBaseDialog(AddNewSpeakerComponent as any, model, viewMode);
  }

  override mapModelToExcelRow(model: Lecture): { [key: string]: any } {
    return {};
  }
  addOrEditModel(lecture?: Lecture): void {
    debugger;
    const model = lecture ?? new Lecture();
    if (!model.meetingHostExternalSpeakerModel) {
      model.meetingHostExternalSpeakerModel = new LectureSpeaker();
    }
    const viewMode = lecture ? ViewModeEnum.EDIT : ViewModeEnum.CREATE;
    const dialogRef = this.dialog.open(AddNewSpeakerComponent as any, {
      width: this.dialogSize.width,
      maxWidth: this.dialogSize.maxWidth,
      disableClose: true,
      data: { model, viewMode, lookups: { lecture: this.lecture } },
    });

    dialogRef.afterClosed().subscribe((result: LectureSpeaker) => {
      if (!result) return;
      debugger;
      this.externalSpeakerModel = result;
      this.form.patchValue(result);
      this.isExternalSpeaker = true;
      this.form.patchValue({ isExternalSpeaker: true });
      this.speakerDataFromManual = result;
      this.speakerDataFromSearch = null;
      this.cd.markForCheck();
    });
  }

  //#region handle extrnal speaker

  // PATCH VALUE OF EXTERNAL SPEAKER PERMENANTLY TRUE (BECOUSE LOGIC CHANGE IT INTERNAL REMOVE)
makeExternalSpeakerTrue(){
  this.form.patchValue({ isExternalSpeaker: true });
}

  initialExtrnalSpakers() {
    if (
      this.form.get('isExternalSpeaker')?.value == true &&
      this.form.get('fullNameAr')?.value != null
    ) {
      this.externalSpeakerModel = this.form.value;
    }
  }

  // Delete external speaker
  deleteSpeaker(): void {
    this.speakerNotFound = false;
    this.searchPhone = '';
    this.searchSSN = '';
    if (this.form) {
      this.form.patchValue(
        {
          // internalSpeakerId: null,
          // isExternalSpeaker: true,
          fullNameAr: null,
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
      console.log(this.form);
      this.form.markAsPristine();
      this.form.markAsUntouched();
    }
    this.cd.markForCheck();
  }
  onClickExternalSpeaker() {
    this.deleteInternalSpeaker();
  }
  //#endregion

  //#region handle internal speaker
  // Search internal speaker
  searchSpeaker(): void {
    if (!this.searchPhone || !this.searchSSN) return;
    this.speakerService.searchSpeaker(this.searchPhone, this.searchSSN).subscribe({
      next: (data) => {
        if (data) {
          this.speakerDataFromSearch = data;
          // this bad behaviour but this bug in backend and i follow it to make service valid
          // why make this to make toggling go in scenario (it will change but after change what bad senario be in  back)
          this.form.patchValue(
            { fullNameEn: data.fullNameAr, internalSpeakerId: data.id },
            { emitEvent: false }
          );
          this.speakerNotFound = false;
          // this.cd.markForCheck();
          // this.cd.detectChanges()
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

  deleteInternalSpeaker() {
    this.speakerDataFromManual = null;
    this.speakerDataFromSearch = null;
    this.speakerNotFound = false;
    this.searchPhone = '';
    this.searchSSN = '';
    if (this.form) {
      this.form.patchValue(
        {
          // isExternalSpeaker: true,
          fullNameEn: null,
          internalSpeakerId: null,
        },
        { emitEvent: false }
      );
      this.form.markAsPristine();
      this.form.markAsUntouched();
    }

    this.cd.markForCheck();
  }
  onClickInternalSpeaker() {
    this.deleteSpeaker();
  }
  //#endregion

  // tooggle handle internal and external speaker and next prev logic
  onChangeSpeakerToggle() {
    this.isExternalSpeaker = this.form.get('isExternalSpeaker')?.value as boolean;
    if ((this?.form?.get('isExternalSpeaker')?.value as boolean) == false) {
      this.isExternalSpeaker = false;
      setRequiredForControls(
        [
          this.form.get('fullNameAr'),
          this.form.get('fkNationalityId'),
          this.form.get('fkDocumentTypeId'),
          this.form.get('fkCountryId'),
          this.form.get('countryCodeNumber'),
          this.form.get('documentNumber'),
          this.form.get('phoneNumber'),
          this.form.get('email'),
        ],
        false
      );
      this.form.patchValue({ isExternalSpeaker: false });
      this.deleteSpeaker();
    } else {
      this.isExternalSpeaker = true;
      this.form.patchValue({ isExternalSpeaker: true });
      setRequiredForControls(
        [
          this.form.get('fullNameAr'),
          this.form.get('fkNationalityId'),
          this.form.get('fkDocumentTypeId'),
          this.form.get('fkCountryId'),
          this.form.get('countryCodeNumber'),
          this.form.get('documentNumber'),
          this.form.get('phoneNumber'),
          this.form.get('email'),
        ],
        true
      );
      setRequiredForControls([this.form.get('fullNameEn')], false);
      this.deleteInternalSpeaker();
    }
  }
  //#region modal dialogs
    openAlertModal(messageKey: string): void {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'VALIDATION.CANNOT_COMPLETE_REQUEST',
          message: messageKey,
        },
      });
    }
    //#endregion
//#region validate internal speaker and external speaker must one of them is not empty
 async beforeNext(): Promise<boolean> {
  const isExternal = this.form.get('isExternalSpeaker')?.value;
  if (!isExternal && !this.validateInternalSpeakerIsNotEmpty()) {
    return false;
  }
  if (isExternal && !this.validateExternalSpeakerIsNotEmpty()) {
    return false;
  }

  return true;
}
validateInternalSpeakerIsNotEmpty(): boolean {
  const internalId = this.form.get('internalSpeakerId')?.value;

  if (!internalId) {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'MEETING.DECISION_LOG.MIN_SPEAKERS_REQUIRED_INTERNAL',
      },
    });

    return false;
  }

  return true;
}
validateExternalSpeakerIsNotEmpty(): boolean {
  if (!this.externalSpeakerModel) {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'MEETING.DECISION_LOG.MIN_SPEAKERS_REQUIRED_EXTERNAL',
      },
    });

    return false;
  }

  return true;
}
//#endregion

}
