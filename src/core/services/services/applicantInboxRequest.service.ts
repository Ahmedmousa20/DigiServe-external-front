import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { AuthModel } from '@shared/models/features/Login/auth-model';
import { userProfile } from '@shared/models/features/Login/Profile';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedListResponseData } from '@shared/models/shared/response/paginated-list-response-data';
import { SingleResponseData } from '@shared/models/shared/response/single-response-data';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ApplicationInboxRequestFilter } from '@shared/models/Services/applicantInboxRequest-filter';

@CastResponseContainer({
  $default: {
    model: () => ApplicantInboxRequest,
  },
  $pagination: {
    model: () => PaginatedList<ApplicantInboxRequest>,
    unwrap: 'data',
    shape: { 'list.*': () => ApplicantInboxRequest },
  },
})
@Injectable({
  providedIn: 'root',
})
export class ApplicantInboxRequestService extends BaseCrudService<ApplicantInboxRequest> {
  override serviceName: string = 'ApplicantInboxRequestService';

  override getUrlSegment(): string {
    return this.urlService.URLS.APPLICATION_INBOX_REQUEST;
  }

  @CastResponse(undefined)
  loadMyInboxPaginated(
    paginationParams: PaginationParams = new PaginationParams(),
    filterOptions: ApplicationInboxRequestFilter = new ApplicationInboxRequestFilter()
  ): Observable<PaginatedList<ApplicantInboxRequest>> {
    const httpParams = new HttpParams({
      fromObject: paginationParams as unknown as Record<string, string>,
    });

    return this.http
      .post<any>(`${this.getUrlSegment()}/my-inbox`, filterOptions || {}, {
        params: httpParams,
        withCredentials: true,
      })
      .pipe(
        map((response) => {
          const payload = response?.data ?? response;

          return {
            list: (payload.list ?? []) as ApplicantInboxRequest[],
            paginationInfo: payload.paginationInfo ?? null,
          };
        }),
        catchError((err) => {
          console.error('Inbox load error', err);
          throw err;
        })
      );
  }

  getCurrentInboxRequestsCount(): Observable<number> {
    return this.http
      .get<{ data: number }>(`${this.getUrlSegment()}/inbox-count`, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          console.error('Inbox count load error', err);
          throw err;
        })
      );
  }

  guaranteeRelatedRequestCreation(requestNumber: string, processId: number): Observable<any> {
    return this.http
      .get<any>(`${this.getUrlSegment()}/related-request-creation-approval/${requestNumber}/${processId}`, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response),
        catchError((err) => {
          console.error('Inbox count load error', err);
          throw err;
        })
      );
  }
  verifyLicense(licenseNumber: string): Observable<any> {
    return this.http
      .get<any>(`${this.getUrlSegment()}/verify-license/${licenseNumber}`, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response),
        catchError((err) => {
          console.error('Inbox count load error', err);
          throw err;
        })
      );
  }
}
