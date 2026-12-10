import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject, Input } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-generic-modal-confirmation',
  imports: [TranslateModule],
  templateUrl: './generic-modal-confirmation.component.html',
  styleUrl: './generic-modal-confirmation.component.scss',
})
export class GenericModalConfirmationComponent {
  dialogRef = inject(MatDialog);

  @Input() confirmLabel: string = 'COMMON.CONFIRM';
  @Input() cancelLabel: string = 'COMMON.CANCEL';
  data = inject(MAT_DIALOG_DATA);
  close(): void {
    this.dialogRef.closeAll();
  }
  confirm(): void {
    if (this.data?.confirm) {
      this.data.confirm();
    }
    this.close();
  }
}
