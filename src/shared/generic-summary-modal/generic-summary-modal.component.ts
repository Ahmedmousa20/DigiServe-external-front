import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { LanguageService } from '@core/services/shared/language.service';
import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router, RouterLinkWithHref } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-generic-summary-modal',
  imports: [TranslateModule],
  templateUrl: './generic-summary-modal.component.html',
  styleUrl: './generic-summary-modal.component.scss',
})
export class GenericSummaryModalComponent {
  readonly data = inject(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<GenericSummaryModalComponent>);
  readonly langService = inject(LanguageService);
  router = inject(Router);
  nav = inject(DynamicNavigationService);
  dataModel: any;
  configOfMatDialog() {
    this.dialogRef.disableClose = true;
  }
  ngOnInit() {
    this.configOfMatDialog();
    this.dataModel = this.data.dataModel;
  }
  isEnglish(): boolean {
    return this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
  returnToHome() {
    this.router.navigate(['/entity-home']);
    this.dialogRef.close();
  }
  CountinueToRequest() {
    const request = {
      fkServiceId: this.dataModel.fkServiceId,
      processId: this.dataModel.processId,
      fkStatusId: this.dataModel.fkStatusId,
      requestNumber: this.dataModel.requestNumber,
      parentRequestNumber: this.dataModel.parentRequestNumber,
    };

    this.nav.navigate(request, false, false, true);
    this.dialogRef.close();
  }
}
