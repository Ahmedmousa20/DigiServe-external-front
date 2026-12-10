import { InquiryStore } from '@core/state/company-inquiry.store';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { DialogRef } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-generic-save-draft-modal',
  imports: [CommonModule, TranslateModule],
  templateUrl: './generic-save-draft-modal.component.html',
  styleUrl: './generic-save-draft-modal.component.scss'
})
export class GenericSaveDraftModalComponent {
  declare direction: LAYOUT_DIRECTION_ENUM;
  languageService = inject(LanguageService);
  // dialogRef = inject(MatDialogRef);
  inquiryStore = inject(InquiryStore)
  dialogRef = inject(MatDialogRef<GenericSaveDraftModalComponent>);
  data = inject<{ saveDraft: boolean, saveRequest: boolean, cancel: boolean }>(MAT_DIALOG_DATA);
  close() {
    this.dialogRef.close();
  }
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  dialog = inject(MatDialog);
  matDialog = inject(MatDialog);
  router = inject(Router);

  confirm(): void {
  this.dialogRef.close(true);
}

}
