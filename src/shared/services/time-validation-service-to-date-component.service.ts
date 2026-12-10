import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';

@Injectable({
  providedIn: 'root',
})
export class TimeValidationServiceToDateComponent {
  constructor(private dialog: MatDialog) {}
  validateTimeRange(timeFrom: string, timeTo: string): boolean {
    if (!timeFrom || !timeTo) {
      return false;
    }
    const fromDate = new Date(timeFrom);
    const toDate = new Date(timeTo);

    fromDate.setFullYear(2000, 0, 1);
    toDate.setFullYear(2000, 0, 1);

    // check case if equality
    debugger;
    if (
      toDate.getHours() === fromDate.getHours() &&
      toDate.getMinutes() === fromDate.getMinutes()
    ) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: 'COMMON.TIME_TO_MUST_BE_AFTER_FROM',
        },
      });

      return false;
    }

    if (toDate <= fromDate) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: 'COMMON.TIME_TO_MUST_BE_AFTER_FROM',
        },
      });
      return false;
    }

    return true;
  }
}
