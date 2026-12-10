import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RequestActionLogsService } from '@core/services/requestActionLogs/request-action-logs.service';

@Component({
  selector: 'app-last-action-log',
  imports: [CommonModule],
  templateUrl: './last-action-log.component.html',
  styleUrl: './last-action-log.component.scss',
})
export class LastActionLogComponent implements OnInit {
  @Input() requestNumber: string | null | undefined = null;

  lastActionLog: any = null;
  isLoading = false;
  errorMessage = '';
  //#region dependency injection

  // private activatedRoute = inject(ActivatedRoute);
  private requestActionLogsService = inject(RequestActionLogsService);
  cd = inject(ChangeDetectorRef);

  //#endregion

  ngOnInit() {
    debugger;
    // this.requestNumber = this.activatedRoute.snapshot.paramMap.get('requestNumber');
    // console.log('Request Number:', this.activatedRoute.snapshot);
    if (this.requestNumber) {
      this.getLastActionLog();
    }
  }

  getLastActionLog(): void {
    if (!this.requestNumber) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.requestActionLogsService
      .getLastLogForApplicantByRequestNumber(this.requestNumber)
      .subscribe({
        next: (res) => {
          this.lastActionLog = res;
          this.cd.markForCheck();

          console.log('Last Action Log:', res);
        },
        error: (err) => {
          console.error('Error while fetching last action log:', err);
          this.errorMessage = 'Failed to load last action log';
        },
      });
  }
}
