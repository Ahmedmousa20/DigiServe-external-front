import { InquiryStore } from '@core/state/company-inquiry.store';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { DialogRef } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-cancel-modal',
  imports: [CommonModule,TranslateModule],
  templateUrl: './cancel-modal.component.html',
  styleUrl: './cancel-modal.component.scss'
})
export class CancelModalComponent {

 declare direction: LAYOUT_DIRECTION_ENUM;
  languageService = inject(LanguageService);
  dialogRef = inject(DialogRef);
  inquiryStore= inject(InquiryStore)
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

  // openDialog(): void {
  //   this.dialogRef.close();
  //   const dialogRef = this.dialog.open(ChangeNumberComponent as any, this.dialogSize);
  //   dialogRef.afterClosed().subscribe();
  // }

  resetData(){
    this.inquiryStore.reset();
    this.router.navigate(['home-individual']);
    this.dialogRef.close();
  }
}
