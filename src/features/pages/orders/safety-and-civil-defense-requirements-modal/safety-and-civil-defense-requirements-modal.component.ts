import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FileUploadComponent } from '@shared/file-upload';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { ConferenceService } from '@core/services/conference/conference-service';
import { ForumService } from '@core/services/features/summit/forum-service';
import { SeminarService } from '@core/services/features/summit/seminar.service';
import { AccompanyingCommercialService } from '@core/services/features/summit/accompanying-commercial.service';
import { AccompanyingConsumptiveService } from '@core/services/features/summit/accompanying-consumptive.service';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { MessageService } from 'primeng/api';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';

@Component({
  selector: 'app-safety-and-civil-defense-requirements',
  standalone: true,
  imports: [CommonModule, ButtonModule, ReactiveFormsModule, FileUploadComponent, TranslateModule , ValidationMessagesComponent],
  // imports: [CommonModule, DialogModule, ButtonModule],
  templateUrl: './safety-and-civil-defense-requirements-modal.component.html',
  styleUrl: './safety-and-civil-defense-requirements-modal.componenet.scss',
})
export class SafetyAndCivilDefenseRequirementsModalComponent implements OnInit {
  dialogRef = inject(MatDialogRef);
  private fb = inject(FormBuilder);
  form!: FormGroup;
  data: any = inject(MAT_DIALOG_DATA);
  note: any;
  showNote: boolean = false;
  informativeService = inject(InformativeService);
  commercialService = inject(CommercialService);
  consumptiveService = inject(ConsumptiveService);
  conferenceService = inject(ConferenceService);
  forumService = inject(ForumService);
  seminarService = inject(SeminarService);
  accompanyingCommercialService = inject(AccompanyingCommercialService);
  accompanyingConsumptiveService = inject(AccompanyingConsumptiveService);
  messageService = inject(MessageService);
  translateService = inject(TranslateService);

  ngOnInit() {
    this.form = this.buildAttachmentsForm();
    if (this.data.fkStatusId == APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection) {
      this.showNote = true;
      this.getNote();
    }
  }

  //#region forms builder
  buildAttachmentsForm() {
    return this.fb.group({
      civilDefenseDocId: [this.data?.civilDefenseDocId || '', Validators.required],
    });
  }
   getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  //#endregion forms builder

  //#region add civil defense document(this will hit according fkservice id what will send to that service)
  addCivilDefenseDocument() {
    debugger
    if (!this.form.valid) {
      return;
    }
    const payload = {
      requestNumber: this.data.requestNumber,
      civilDefenseDocId: this.form.value.civilDefenseDocId,
    };
    let request$;
    switch (this.data.fkServiceId) {
      case SERVICE_TYPE_ENUM.CONSUMPTIVE:
        request$ = this.consumptiveService.addConsumptiveCivilDefenseDocument(payload);
        break;
      case SERVICE_TYPE_ENUM.COMMERCIAL:
        request$ = this.commercialService.addCommercialCivilDefenseDocument(payload);
        break;
      case SERVICE_TYPE_ENUM.INFORMATIVE:
        request$ = this.informativeService.addInformativeCivilDefenseDocument(payload);
        break;
      case SERVICE_TYPE_ENUM.CONFERENCE:
        request$ = this.conferenceService.addConferenceCivilDefenseDocument(payload);
        break;
      case SERVICE_TYPE_ENUM.FORUM:
        request$ = this.forumService.addForumCivilDefenseDocument(payload);
        break;
      case SERVICE_TYPE_ENUM.SEMINAR:
        request$ = this.seminarService.addSeminarCivilDefenseDocument(payload);
        break;
      case SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL:
        request$ =
          this.accompanyingCommercialService.addAccompanyingCommercialCivilDefenseDocument(payload);
        break;
      case SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE:
        request$ =
          this.accompanyingConsumptiveService.addAccompanyingConsumptiveCivilDefenseDocument(
            payload
          );
        break;
      default:
        return;
    }

    request$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: this.translateService.instant('COMMON.SUCCESS'),
          detail: this.translateService.instant('COMMON.SUCCESS'),
        });
        this.dialogRef.close(this.form.value);
      },
      error: () => {
        this.dialogRef.close();
      },
    });
  }
  //#endregion

  //#region SHOW NOTE WHICH RETRIVED FROM INTERNAL
  getNote() {
    return this.informativeService.getLastLogByRequestNumber(this.data.requestNumber).subscribe({
      next: (res) => {
        this.note = res?.data?.employeesLastlog?.externalMessage || "----";
        this.showNote = true
      },
      error: (error) => {
        this.showNote = false
        console.error('Error fetching note:', error);
      },
    });
  }

  //#endregion
  onCancel() {
    this.dialogRef.close();
  }
}
