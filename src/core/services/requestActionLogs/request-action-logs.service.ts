import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Injectable } from '@angular/core';
import { Lecture } from '@shared/models/features/Lecture/Lecture';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer } from 'cast-response';
import { catchError, map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RequestActionLogsService extends BaseCrudService<any> {
  override serviceName: string = 'RequestActionLogsService';
  override getUrlSegment(): string {
    return this.urlService.URLS.RequestActionLogs;
  }
  getLogsByRequestNumber(requestNumber: string | null) {
    return this.http
      .get<any>(`${this.getUrlSegment()}/LastLogByRequestNumber/${requestNumber}`, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  getLastLogForApplicantByRequestNumber(requestNumber: string | null) {
    return this.http
      .get<any>(`${this.getUrlSegment()}/lastLogForApplicantByRequestNumber/${requestNumber}`, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }
}
