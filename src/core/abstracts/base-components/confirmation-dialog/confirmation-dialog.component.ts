import { DIALOG_ENUM } from '@core/enums/dialog-enum';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { ConfirmationDialogData } from '@shared/models/shared/confirmation-dialog-data';
import { LanguageService } from '@core/services/shared/language.service';
import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-confirmation-dialog',
  imports: [TranslateModule],
  templateUrl: './confirmation-dialog.component.html',
  styleUrl: './confirmation-dialog.component.scss',
})
export class ConfirmationDialogComponent {
  declare direction: LAYOUT_DIRECTION_ENUM;
  languageService = inject(LanguageService);

  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmationDialogData
  ) {
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;
  }

  onConfirm(): void {
    this.dialogRef.close(DIALOG_ENUM.OK);
  }

  onCancel(): void {
    this.dialogRef.close(DIALOG_ENUM.CANCEL);
  }
}
