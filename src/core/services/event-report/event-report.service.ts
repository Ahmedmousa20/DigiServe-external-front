import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { EventReportList } from '@shared/models/Services/event-report/event-report-list';
import { EventReportWrapper } from '@shared/models/Services/event-report/event-report-wrapper';
import { EventReportFilter } from '@shared/models/Services/event-report/eventReport-filter';
import { MainEventReport } from '@shared/models/Services/event-report/main-event-report';
import { ReportBaseRequest } from '@shared/models/Services/event-report/report-base-request';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import {
  CastResponse,
  CastResponseContainer,
  HasInterception,
  InterceptParam,
} from 'cast-response';
import { catchError, map, Observable } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => MainEventReport,
  },
  $header: {
    model: () => ReportBaseRequest,
    unwrap: 'data',
  },
  $mainData: {
    model: () => EventReportWrapper,
    unwrap: 'data',
  },
  $reportsList: {
    model: () => PaginatedList<EventReportList>,
    unwrap: 'data',
    shape: { 'list.*': () => EventReportList },
  },
})
@Injectable({
  providedIn: 'root',
})
export class EventReportService extends BaseCrudService<EventReportList> {
  override serviceName: string = 'EventReportService';

  override getUrlSegment(): string {
    return this.urlService.URLS.EVENT_REPORT;
  }

  @CastResponse(undefined, { fallback: '$header' })
  getEventReportHeaderByRequestNumber(requestNumber: string) {
    return this.http.get(`${this.getUrlSegment()}/report-header/${requestNumber}`);
  }

  @CastResponse(undefined, { fallback: '$mainData' })
  getEventReportByRequestNumber(requestNumber: string) {
    return this.http.get(`${this.getUrlSegment()}/${requestNumber}`);
  }
  @CastResponse(undefined)
  loadMyReportsPaginated(
    paginationParams: PaginationParams = new PaginationParams(),
    filterOptions: EventReportFilter = new EventReportFilter()
  ): Observable<PaginatedList<EventReportList>> {
    const httpParams = new HttpParams({
      fromObject: paginationParams as unknown as Record<string, string>,
    });

    return this.http
      .post<any>(`${this.getUrlSegment()}/reports`, filterOptions || {}, {
        params: httpParams,
        withCredentials: true,
      })
      .pipe(
        map((response) => {
          const payload = response?.data ?? response;

          return {
            list: (payload.list ?? []) as EventReportList[],
            paginationInfo: payload.paginationInfo ?? null,
          };
        }),
        catchError((err) => {
          console.error('Inbox load error', err);
          throw err;
        })
      );
  }

    @CastResponse(undefined, { fallback: '$default' })
  addEventReport(data: MainEventReport): Observable<MainEventReport> {
    return this.http.post<MainEventReport>(`${this.getUrlSegment()}/`, data, {
      withCredentials: true,
    });
  }

}
