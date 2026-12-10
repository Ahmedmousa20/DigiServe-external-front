import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { Component, inject, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AccordionModule } from 'primeng/accordion';
import { InputNumber } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { InputText } from 'primeng/inputtext';
import { MainEventReport } from '@shared/models/Services/event-report/main-event-report';
import { EventReportService } from '@core/services/event-report/event-report.service';
import { ReportBaseRequest } from '@shared/models/Services/event-report/report-base-request';
import { EventReportWrapper } from '@shared/models/Services/event-report/event-report-wrapper';
import { CommonModule } from '@angular/common';
import { AlertService } from '@core/services/shared/alert.service';
import { TranslateModule } from '@ngx-translate/core';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { DIALOG_ENUM } from '@core/enums/dialog-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';

@Component({
  selector: 'app-report-after-event-add-modal',
  imports: [
    AccordionModule,
    InputNumber,
    TextareaModule,
    InputText,
    ReactiveFormsModule,
    CommonModule,
    TranslateModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './report-after-event-add-modal.component.html',
  styleUrl: './report-after-event-add-modal.component.scss',
})
export class ReportAfterEventAddModalComponent implements OnInit {
  requestNumber!: string;
  applicationNumber!: string;
  form!: FormGroup;
  isSubmitting: boolean = false;
  reportData?: ReportBaseRequest;
  alertService = inject(AlertService);
  langService = inject(LanguageService);
  fkServiceId?: number;
  SERVICES_ENUM = SERVICE_TYPE_ENUM;
  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { requestNumber: string; applicationNumber: string; fkServiceId: number },
    private dialogRef: MatDialogRef<ReportAfterEventAddModalComponent>,
    private fb: FormBuilder,
    private eventReportService: EventReportService
  ) {
    debugger;
    this.requestNumber = data?.requestNumber ?? '';
    this.applicationNumber = data?.applicationNumber ?? '';
    this.fkServiceId = data?.fkServiceId ?? null;
    this.buildForm();
  }

  buildForm(): void {
    const model = new MainEventReport();
    model.serviceId = 12;
    model.requestNumber = this.requestNumber;
    model.applicationNumber = this.applicationNumber;

    const formConfig = model.buildForm();
    this.form = this.fb.group(formConfig.controls);
  }

  ngOnInit(): void {
    this.getEventReportByRequestNumber();
  }

  getControl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  private getEventReportByRequestNumber() {
    if (this.requestNumber) {
      this.eventReportService.getEventReportHeaderByRequestNumber(this.requestNumber).subscribe({
        next: (res: any) => {
          this.reportData = res.data;
        },
        error: (err) => {
          console.error('Error fetching event report:', err);
        },
      });
    }
  }

  IsCurrentLangEnglish(): any {
    const isEnglish = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    return isEnglish;
  }

  onSubmit(): void {
    debugger;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const model = new MainEventReport();
    Object.assign(model, this.form.value);

    this.eventReportService.addEventReport(model).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.dialogRef.close(response);
        this.alertService.showSuccessMessage({
          messages: ['COMMON.SAVED_SUCCESSFULLY'],
        });
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Error submitting event report:', error);
      },
    });
  }
  close() {
    this.dialogRef.close(DIALOG_ENUM.CANCEL);
  }
}
