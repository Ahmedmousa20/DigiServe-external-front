import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { MenuItem } from 'primeng/api';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { SafetyAndCivilDefenseRequirementsModalComponent } from './safety-and-civil-defense-requirements-modal.component';

export interface CivilDefenseAttachRequest {
  requestNumber?: string | null;
  fkServiceId?: number | null;
  fkStatusId?: number | null;
  civilDefenseDocId?: string | null;
}

/**
 * "Attach the required files" / "Attach civil defense requirements" entry for a details page
 * options menu, mirroring the action offered in the My Orders list. Paid temporary-location
 * requests wait in these two statuses for the applicant to upload the civil defense files.
 *
 * The modal lives in the features layer, so details pages pass this through `customActions`;
 * the shared action-buttons component must not import from @features.
 */
export function buildCivilDefenseAttachActions(
  dialog: MatDialog,
  translate: TranslateService,
  request: CivilDefenseAttachRequest
): MenuItem[] {
  const statusId = request.fkStatusId;
  const isCorrection = statusId === APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection;
  const canAttach =
    isCorrection || statusId === APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements;

  if (!canAttach) return [];

  return [
    {
      label: translate.instant(
        isCorrection ? 'VISA.ATTACH_CIVIL_DEFENSE_REQUIREMENTS' : 'VISA.ATTACH_REQUIRED_FILES'
      ),
      command: () => {
        const dialogRef = dialog.open(SafetyAndCivilDefenseRequirementsModalComponent, {
          width: '100%',
          maxWidth: '1024px',
          data: request,
        });

        dialogRef.afterClosed().subscribe((result: any) => {
          // Status and attachments change server-side; reload so the page reflects them.
          if (result) window.location.reload();
        });
      },
    },
  ];
}
