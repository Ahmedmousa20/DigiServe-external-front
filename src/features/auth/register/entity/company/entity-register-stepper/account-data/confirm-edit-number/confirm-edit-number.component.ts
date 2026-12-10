import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { ChangeNumberComponent } from '../change-number/change-number.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-confirm-edit-number',
  imports: [CommonModule,TranslateModule],
  templateUrl: './confirm-edit-number.component.html',
  styleUrl: './confirm-edit-number.component.scss',
})
export class ConfirmEditNumberComponent {
  declare direction: LAYOUT_DIRECTION_ENUM;
  languageService = inject(LanguageService);
  dialogRef = inject(DialogRef);
  close() {
    this.dialogRef.close();
  }
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  dialog = inject(MatDialog);
  matDialog = inject(MatDialog);
  openDialog(): void {
    this.dialogRef.close();
    const dialogRef = this.dialog.open(ChangeNumberComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
