import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { UrlService } from '@core/services/url.service';
import { ApplicationInboxRequestStatus } from '../status/application-inbox-request-status';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { Status } from '../status/Status';

@Injectable({ providedIn: 'root' })
export class StatusSplitedbycommaService {
  serviceName: string = 'StatusSplitedbycommaService';

  constructor(
    private http: HttpClient,
    private urlService: UrlService
  ) {}

  /**
   * Gets base API segment for this service.
   */
  getUrlSegment(): string {
    return this.urlService.URLS.STATUS_SPLITED_BY_COMMA;
  }

  /**
   * Fetches status options for given comma-separated status IDs.
   */
  getStatusOptions(statusIds: number[]): Observable<ApplicationInboxRequestStatus[]> {
    const payload = {
      isActive: true,
      statusIds: statusIds.join(','),
    };

    return this.http
      .post<{
        data: { list: Status[] };
        error: any;
      }>(`${this.getUrlSegment()}/get-with-ids-splited-by-comma`, payload)
      .pipe(
        map((res) =>
          res.data.list.map((status) => ({
            id: status.id,
            nameEn: status.name,
            nameAr: status.nameAr,
            value: status.id as APPLICATION_STATUS_ENUM,
          }))
        )
      );
  }
}
