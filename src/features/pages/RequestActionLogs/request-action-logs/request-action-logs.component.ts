import { Component, inject, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RequestActionLogsService } from '@core/services/requestActionLogs/request-action-logs.service';
import { TranslateModule } from '@ngx-translate/core';
import { RequestActionLogs } from '@shared/models/features/requestActionLogs/RequestActionLogs';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-request-action-logs',
  imports: [ TranslateModule,],
  templateUrl: './request-action-logs.component.html',
  styleUrl: './request-action-logs.component.scss'
})
export class RequestActionLogsComponent {
  RequestActionLogs:RequestActionLogs = new RequestActionLogs();
    private route= inject(ActivatedRoute);
  private destroy$ = new Subject<void>();
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      console.log(data);

      this.RequestActionLogs = data['requestActionLogs'] ?? null;
      console.log(this.RequestActionLogs);

    });
  }

  ngOnDestroy(): void {

    this.destroy$.next();
    this.destroy$.complete();
  }
}
