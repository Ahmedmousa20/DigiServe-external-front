import { Component, Inject, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { EventReportService } from '@core/services/event-report/event-report.service';
import { AlertService } from '@core/services/shared/alert.service';
import { LanguageService } from '@core/services/shared/language.service';
import { EventReportWrapper } from '@shared/models/Services/event-report/event-report-wrapper';
import { AccordionModule } from 'primeng/accordion';
import { TranslateModule } from '@ngx-translate/core';
import { DIALOG_ENUM } from '@core/enums/dialog-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-report-after-event-modal',
  imports: [AccordionModule, TranslateModule , CommonModule],
  templateUrl: './report-after-event-modal.component.html',
  styleUrl: './report-after-event-modal.component.scss',
})
export class ReportAfterEventModalComponent {
  requestNumber!: string;
  reportData?: EventReportWrapper;
  alertService = inject(AlertService);
  langService = inject(LanguageService);
  fkServiceId?: number;
  SERVICES_ENUM = SERVICE_TYPE_ENUM;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { requestNumber: string; fkServiceId: number },
    private dialogRef: MatDialogRef<ReportAfterEventModalComponent>,
    private eventReportService: EventReportService
  ) {
    this.requestNumber = data?.requestNumber ?? '';
    this.fkServiceId = data?.fkServiceId ?? null;
  }

  ngOnInit(): void {
    this.getEventReportByRequestNumber();
  }
  private getEventReportByRequestNumber() {
    if (this.requestNumber) {
      this.eventReportService.getEventReportByRequestNumber(this.requestNumber).subscribe({
        next: (res: any) => {
          this.reportData = res.data;
        },
        error: (err) => {
          console.error('Error fetching event report:', err);
        },
      });
    }
  }
  close() {
    this.dialogRef.close(DIALOG_ENUM.CANCEL);
  }

  IsCurrentLangEnglish(): any {
    const isEnglish = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    return isEnglish;
  }
}
