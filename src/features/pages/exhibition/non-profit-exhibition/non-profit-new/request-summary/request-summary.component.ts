import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TermsAndConditionsModalComponent } from '@shared/components/shared-components/terms-and-conditions-modal/terms-and-conditions-modal.component';
import { RequestSummaryModalComponent } from './request-summary-modal/request-summary-modal.component';
import { SummaryComponent } from '../../../shared/summary/summary.component';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';

@Component({
  selector: 'app-request-summary',
  imports: [TermsAndConditionsModalComponent, RequestSummaryModalComponent, SummaryComponent],
  templateUrl: './request-summary.component.html',
  styleUrl: './request-summary.component.scss'
})
export class RequestSummaryComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  dialog = inject(MatDialog);

  openTermsAndConditionsModal(): void {
    const dialogRef = this.dialog.open(TermsConditionsModalComponent as any, this.dialogSize);
  }
  openRequestSummaryModal(): void {
    const dialogRef = this.dialog.open(RequestSummaryModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
