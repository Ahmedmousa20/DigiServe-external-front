import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { ApplicationRoleNames } from '@core/enums/application-role-names';
import { LanguageService } from '@core/services/shared/language.service';
import { CancelRequestNotesModalComponent } from '@features/pages/meeting/shared-meeting-component/cancel-request-notes-modal/cancel-request-notes-modal/cancel-request-notes-modal.component';
import { TranslateModule } from '@ngx-translate/core';
import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';

@Component({
  selector: 'app-decision-log-tab',
imports: [CommonModule, TranslateModule, MatDialogModule],
  templateUrl: './decision-log-tab.component.html',
  styleUrl: './decision-log-tab.component.scss'
})
export class DecisionLogTabComponent {
 @Input() logs: RequestActionLog[] = [];

  private dialog = inject(MatDialog);
  readonly langService = inject(LanguageService);

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  openNotes(item: RequestActionLog): void {
    this.dialog.open(CancelRequestNotesModalComponent, {
      ...this.dialogSize,
      data: {
        internalMessage: item?.internalMessage ?? '',
        externalMessage: item?.externalMessage ?? '',
      },
    });
  }

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getArAndEnProperty(item, baseProperty);
  }


  canDisplayActorInformation(currentLog: RequestActionLog): boolean {
    if (currentLog.roleNameEn?.trim() === ApplicationRoleNames.Applicant) {
      return true;
    }
    return false;
  }
}
