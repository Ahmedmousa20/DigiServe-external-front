import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
export interface GenericModalAlertData {
  title: string;
  message: string;
  /** Optional translation keys listed under the message (e.g. the declarations still to accept). */
  items?: string[];
}

@Component({
  selector: 'app-generic-modal-alert',
  imports: [TranslateModule],
  templateUrl: './generic-modal-alert.component.html',
  styleUrl: './generic-modal-alert.component.scss'
})
export class GenericModalAlertComponent {

 dialogRef = inject(MatDialogRef);
   data = inject<GenericModalAlertData>(MAT_DIALOG_DATA);

  close() {
    this.dialogRef.close(); 
  }
  dialogSize = {
    width: '100%',
    maxWidth: '400px',
  };

  // openUnableCompleteRequestModal(): void {
  //   const dialogRef = this.dialogRef.open(UnableCompleteRequestModalComponent as any, this.dialogSize);
  //   dialogRef.afterClosed().subscribe();
  // }



}
