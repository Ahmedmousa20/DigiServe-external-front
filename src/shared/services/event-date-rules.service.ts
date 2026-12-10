import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';

export interface EventDateRules {
  /** Event start date (Date or ISO string). Nothing is checked when it is empty. */
  start: Date | string | null | undefined;
  /** Event end date; omit for single-day events. */
  end?: Date | string | null;
  /** AVAILABLE_DAYS_BEFORE_APPLY system setting: minimum days between today and the start date. */
  daysBefore: unknown;
  /** EVENT_CONTINUE_DAYS system setting: maximum event length in days, start and end inclusive. */
  maxDurationDays?: unknown;
}

/**
 * Enforces the "application rules" box shown on the date steps (notice period and maximum
 * duration, both from system settings) when the user presses Next. The date pickers apply the
 * same limits, but a date carried over from the original request or typed by hand skips them.
 */
@Injectable({ providedIn: 'root' })
export class EventDateRulesService {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);

  /** Returns false and shows an alert when a rule is broken. */
  validate(rules: EventDateRules): boolean {
    if (!rules.start) return true;
    const start = this.toDateOnly(rules.start);

    const daysBefore = Number(rules.daysBefore) || 0;
    const today = this.toDateOnly(new Date());
    const earliestStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysBefore);
    if (start < earliestStart) {
      this.alert('COMMON.EVENT_START_MIN_NOTICE', daysBefore);
      return false;
    }

    const maxDuration = Number(rules.maxDurationDays) || 0;
    if (rules.end && maxDuration > 0) {
      const end = this.toDateOnly(rules.end);
      const duration = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      if (duration > maxDuration) {
        this.alert('COMMON.EVENT_MAX_DURATION_EXCEEDED', maxDuration);
        return false;
      }
    }
    return true;
  }

  /** Alert for a total number of selected days above the maximum (separate-days mode). */
  alertMaxDurationExceeded(maxDuration: number): void {
    this.alert('COMMON.EVENT_MAX_DURATION_EXCEEDED', maxDuration);
  }

  private alert(key: string, days: number): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: this.translate.instant(key, { days }),
      },
    });
  }

  private toDateOnly(value: Date | string): Date {
    const d = new Date(value);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
}
