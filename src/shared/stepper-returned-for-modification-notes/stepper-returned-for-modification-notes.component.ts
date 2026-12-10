import { ChangeDetectorRef, Component, inject, Input } from '@angular/core';
import { RequestActionLogsService } from '@core/services/requestActionLogs/request-action-logs.service';

@Component({
  selector: 'app-stepper-returned-for-modification-notes',
  imports: [],
  templateUrl: './stepper-returned-for-modification-notes.component.html',
  styleUrl: './stepper-returned-for-modification-notes.component.scss',
})
export class StepperReturnedForModificationNotesComponent {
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
