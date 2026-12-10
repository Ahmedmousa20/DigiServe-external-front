import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TermsAndConditionsModalComponent } from '@shared/components/shared-components/terms-and-conditions-modal/terms-and-conditions-modal.component';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';

@Component({
  selector: 'app-summary-forum',
  imports: [TermsAndConditionsModalComponent],
  templateUrl: './summary-forum.component.html',
  styleUrl: './summary-forum.component.scss'
})
export class SummaryForumComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  dialog = inject(MatDialog);
  openTermsAndConditionsModal(): void {
    const dialogRef = this.dialog.open(TermsConditionsModalComponent as any, this.dialogSize);
  }
}
