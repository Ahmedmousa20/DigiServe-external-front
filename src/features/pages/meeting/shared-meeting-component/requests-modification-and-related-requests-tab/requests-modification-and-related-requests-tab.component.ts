import { LanguageService } from '@core/services/shared/language.service';
import { CommonModule, DatePipe, NgClass } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { RelatedRequests } from '@shared/models/features/workshop/workhop/related-requests';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { resolveStatusStyle } from '@core/utils/general-helper';
import { TableEmptyStateComponent } from '@shared/empty-state/table-empty-state/table-empty-state.component';
import { MatDialog } from '@angular/material/dialog';
import { ReportAfterEventModalComponent } from '@shared/report-after-event-modal/report-after-event-modal.component';
import { SERVICE_ID_ENUM } from '@core/enums/service-id-enum';

@Component({
  selector: 'app-requests-modification-and-related-requests-tab',
  standalone: true,
  imports: [
    NgClass,
    TableModule,
    TranslateModule,
    DatePipe,
    TableEmptyStateComponent,
    CommonModule,
  ],
  templateUrl: './requests-modification-and-related-requests-tab.component.html',
  styleUrl: './requests-modification-and-related-requests-tab.component.scss',
})
export class RequestsModificationAndRelatedRequestsTabComponent implements OnInit {
  ngOnInit(): void {
    console.log(this.relatedRequests);
  }
  @Input() relatedRequests: any[] = [];

  langService = inject(LanguageService);
  private nav = inject(DynamicNavigationService);
  APPLICATION_STATUS_ENUM = APPLICATION_STATUS_ENUM;
  serviceIdEnum = SERVICE_ID_ENUM;

  underProcessingStatuses: number[] = [
    this.APPLICATION_STATUS_ENUM.UnderProcessing,
    this.APPLICATION_STATUS_ENUM.PendingRequestSelection, // 9
    this.APPLICATION_STATUS_ENUM.AwaitingResponsibleDecision, // 10
    this.APPLICATION_STATUS_ENUM.AwaitingManagerDecision, // 11
    this.APPLICATION_STATUS_ENUM.AwaitingGeneralManagerDecision, // 12
    this.APPLICATION_STATUS_ENUM.ReturnedAfterCompletingRequirements, // 13
    this.APPLICATION_STATUS_ENUM.AwaitingModification,
    this.APPLICATION_STATUS_ENUM.ReturnedAfterModification,
  ];

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getPropretyArAndEnDynamic(item, baseProperty);
  }

  getStatusStyle(statusId: number) {
    return resolveStatusStyle(statusId, this.APPLICATION_STATUS_ENUM, this.underProcessingStatuses);
  }

  goToRequest(row: RelatedRequests) {
    this.nav.navigate(row);
  }

  processingAliasStatuses: number[] = [
    APPLICATION_STATUS_ENUM.PendingRequestSelection, // 9
    APPLICATION_STATUS_ENUM.AwaitingManagerDecision, // 11
    APPLICATION_STATUS_ENUM.AwaitingGeneralManagerDecision, // 12
    APPLICATION_STATUS_ENUM.ReturnedAfterCompletingRequirements, // 13
    APPLICATION_STATUS_ENUM.AwaitingResponsibleDecision, // 10
    APPLICATION_STATUS_ENUM.AwaitingModification, // 14
    APPLICATION_STATUS_ENUM.ReturnedAfterModification, // 15
  ];

  getLocalizedStatusName(row: any): string {
    if (!row) return '-------';

    if (this.processingAliasStatuses.includes(row.fkStatusId)) {
      const patchedRow = {
        ...row,
        statusName: 'Under Processing',
        statusNameAr: 'قيد الدراسة',
      };

      return this.getArAndEnProprety(patchedRow, 'statusName') ?? '-------';
    }

    return this.getArAndEnProprety(row, 'statusName') ?? '-------';
  }
  dialog = inject(MatDialog);

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  reportAfterEvent(requestNumber: string, fkServiceId: string): void {
    const dialogRef = this.dialog.open(ReportAfterEventModalComponent as any, {
      ...this.dialogSize,
      data: {
        requestNumber: requestNumber,
        fkServiceId: fkServiceId,
      },
    });
    dialogRef.afterClosed().subscribe();
  }
}
