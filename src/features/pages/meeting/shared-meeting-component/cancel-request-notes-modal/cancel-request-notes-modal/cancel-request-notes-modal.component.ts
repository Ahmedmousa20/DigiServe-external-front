import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-cancel-request-notes-modal',
  templateUrl: './cancel-request-notes-modal.component.html',
  styleUrls: ['./cancel-request-notes-modal.component.css'],
  imports: [CommonModule,TranslateModule],
})
export class CancelRequestNotesModalComponent {
  data = inject(MAT_DIALOG_DATA) as { internalMessage?: string; externalMessage?: string };
  private dialogRef = inject(MatDialogRef<CancelRequestNotesModalComponent>);

  close(): void {
    this.dialogRef.close();
  }
}
