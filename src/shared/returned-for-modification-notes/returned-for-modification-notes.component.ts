import { Component, DestroyRef, Input, OnChanges, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { STATUS_ENUM } from '@core/enums/status-enum';
import { RequestActionLogsService } from '@core/services/requestActionLogs/request-action-logs.service';

/**
 * "ملاحظات توضيحية على الطلب" section on request details pages. While the request is awaiting
 * completion of requirements it shows the licensing authority's last note to the applicant;
 * for any other status it renders nothing.
 */
@Component({
  selector: 'app-returned-for-modification-notes',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './returned-for-modification-notes.component.html',
  styleUrl: './returned-for-modification-notes.component.scss',
})
export class ReturnedForModificationNotesComponent implements OnChanges {
  @Input() requestNumber: string | null | undefined = null;
  @Input() statusId: number | null | undefined = null;

  private readonly requestActionLogsService = inject(RequestActionLogsService);
  private readonly destroyRef = inject(DestroyRef);
  private loadedFor: string | null = null;

  readonly isVisible = signal(false);
  readonly note = signal<string | null>(null);

  ngOnChanges(): void {
    const requestNumber = this.requestNumber || null;
    const isAwaitingCompletion =
      Number(this.statusId) === STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS;

    if (!requestNumber || !isAwaitingCompletion) {
      this.loadedFor = null;
      this.isVisible.set(false);
      this.note.set(null);
      return;
    }
    if (this.loadedFor === requestNumber) return;

    this.loadedFor = requestNumber;
    this.requestActionLogsService
      .getLastLogForApplicantByRequestNumber(requestNumber)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (log) => {
          if (this.loadedFor !== requestNumber) return;
          this.note.set(log?.externalMessage?.trim() || null);
          this.isVisible.set(true);
        },
        error: () => {
          if (this.loadedFor !== requestNumber) return;
          this.note.set(null);
          this.isVisible.set(true);
        },
      });
  }
}
