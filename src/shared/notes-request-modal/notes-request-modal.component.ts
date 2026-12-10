import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-notes-request-modal',
  imports: [TranslateModule],
  templateUrl: './notes-request-modal.component.html',
  styleUrl: './notes-request-modal.component.scss',
})
export class NotesRequestModalComponent {
  private dialogRef = inject(MatDialogRef<NotesRequestModalComponent>);
  data = inject(MAT_DIALOG_DATA) as { cancelLinkedAccountNote: string };

  close(): void {
    this.dialogRef.close();
  }
}