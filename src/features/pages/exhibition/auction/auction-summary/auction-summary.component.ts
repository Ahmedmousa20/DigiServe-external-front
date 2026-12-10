import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TermsAndConditionsModalComponent } from '../../../../../shared/components/shared-components/terms-and-conditions-modal/terms-and-conditions-modal.component';
import { SummaryComponent } from '../../shared/summary/summary.component';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';

@Component({
  selector: 'app-auction-summary',
  imports: [SummaryComponent],
  templateUrl: './auction-summary.component.html',
  styleUrl: './auction-summary.component.scss'
})
export class AuctionSummaryComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  dialog = inject(MatDialog);
  openTermsAndConditions(): void {
    const dialogRef = this.dialog.open(TermsConditionsModalComponent as any, this.dialogSize);
  }
}
