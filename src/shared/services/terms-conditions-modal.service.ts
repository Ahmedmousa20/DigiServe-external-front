import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';

@Injectable({
  providedIn: 'root'
})
export class TermsConditionsModalService {
  private dialog = inject(MatDialog);

  openTermsModal(): Observable<boolean | undefined> {
    const dialogRef = this.dialog.open(TermsConditionsModalComponent, {
      width: '90vw',
      maxWidth: '800px',
      maxHeight: '90vh',
      disableClose: false,
      panelClass: 'terms-modal-panel'
    });

    return dialogRef.afterClosed();
  }
}