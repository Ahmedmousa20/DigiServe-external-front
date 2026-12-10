import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';

import { LanguageService } from '@/services/shared/language.service';
import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';
import { CancelRequestNotesModalComponent } from '@features/pages/meeting/shared-meeting-component/cancel-request-notes-modal/cancel-request-notes-modal/cancel-request-notes-modal.component';


@Component({
  selector: 'app-decision-log-tab',
  standalone: true,
  imports: [CommonModule, TranslateModule, MatDialogModule],
  templateUrl: './decision-log-tab.component.html',
  styleUrl: './decision-log-tab.component.scss',
})
export class DecisionLogTabComponent {
  @Input() logs: RequestActionLog[] | undefined = [];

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

  getPropretyName(item: any, baseProperty: string) {
    return this.langService.getLocalizedValueDynamic(item, baseProperty);
  }

    // The notes modal only renders the external message, so drive the button off the
    // message itself instead of a fixed action-type whitelist, which silently excluded
    // newer actions such as "Returned After Completion of Requirements".
    canOpenNotes(currentLog: RequestActionLog): boolean {
      return !!currentLog?.externalMessage?.trim();
    }
}
