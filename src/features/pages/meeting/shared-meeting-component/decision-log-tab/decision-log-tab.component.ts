import { Component, inject, Input } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { ApplicationRoleNames } from '@core/enums/application-role-names';
import { LanguageService } from '@core/services/shared/language.service';
import { resolveStatusStyle } from '@core/utils/general-helper';
import { EditRequestNotesModalComponent } from '@features/pages/exhibition/informative/Informative-Modification-preview/modals/edit-request-notes-modal/edit-request-notes-modal.component';
import { TranslateModule } from '@ngx-translate/core';
import { WorkshopModificationSummaryReadModel } from '@shared/models/Services/workshops/modification/readModels/workshop-modification-summary-read-model';
import { MenuItem } from 'primeng/api';
import { EditNameModalComponent } from '../edit-name-modal/edit-name-modal.component';
import { UserDeatilsModalComponent } from '../user-deatils-modal/user-deatils-modal.component';
import { InternshipModificationSummaryReadModel } from '@shared/models/Services/internship/modification/readModels/internshipModificationSummaryReadModel';
import { CommonModule } from '@angular/common';
import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';
import { CancelRequestNotesModalComponent } from '../cancel-request-notes-modal/cancel-request-notes-modal/cancel-request-notes-modal.component';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';

@Component({
  selector: 'app-decision-log-tab',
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

  // The notes modal only renders the external message, so drive the button off the
  // message itself instead of a fixed action-type whitelist, which silently excluded
  // newer actions such as "Returned After Completion of Requirements".
  canOpenNotes(currentLog: RequestActionLog): boolean {
    return !!currentLog?.externalMessage?.trim();
  }

  translate(item: any, field: string): string {
    return this.langService.getLocalizedValueDynamic(item, field);
  }
  isCurrentLanguageEn() {
    return this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
  // Internal employees perform these actions, so their name/role must stay
  // hidden from the applicant.
  private readonly internalActorStatuses: number[] = [
    APPLICATION_STATUS_ENUM.PendingCompletionOfRequirements,
    APPLICATION_STATUS_ENUM.RequestRejected,
  ];

  canDisplayActorInformation(currentLog: RequestActionLog): boolean {
    return currentLog.roleNameEn?.trim() === ApplicationRoleNames.Applicant;
  }
}
