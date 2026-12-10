import { paged, PagedQueryBuilder } from '@shared/models/shared/response/getPaged/paged.builder';
import { PagedResult, PagedRequest } from '@shared/models/shared/response/getPaged/paged-request';
import { BaseCrudServiceContract } from '@core/contracts/base-crud-service-contract';
import { OptionsContract } from '@core/contracts/options-contract';
import { catchError, map, Observable, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { UrlService } from '@core/services/url.service';
import { CastResponse, HasInterception, InterceptParam } from 'cast-response';
import { ServiceContract } from '@core/contracts/service-contract';
import { RegisterServiceMixin } from '@core/mixins/register-service-mixin';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { PaginatedListResponseData } from '@shared/models/shared/response/paginated-list-response-data';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { genericDateOnlyConvertor } from '@core/utils/general-helper';
import { ResponseData } from '@shared/models/shared/response/response-data';

export abstract class BaseCrudService<Model, PrimaryKey = number>
  extends RegisterServiceMixin(class {})
  implements BaseCrudServiceContract<Model, PrimaryKey>, ServiceContract
{
  abstract serviceName: string;
  protected urlService = inject(UrlService);
  protected http = inject(HttpClient);

  abstract getUrlSegment(): string;

  @CastResponse()
  load(options?: OptionsContract | undefined): Observable<Model[]> {
    return this.http
      .get<ListResponseData<Model>>(this.getUrlSegment(), {
        params: new HttpParams({
          fromObject: options as never,
        }),
        withCredentials: true,
      })
      .pipe(map((response) => response.data as Model[]))
      .pipe(
        catchError((err) => {
          // Let the global ErrorHandler handle it
          throw err;
        })
      );
  }
  getPaged(req: PagedRequest): Observable<PagedResult<Model>> {
    // لو عندك Sanitize/Normalize قبل الإرسال:
    // req = sanitizePagedRequest(req);

    return this.http
      .post<PagedResult<Model>>(this.getUrlSegment() + '/GetPaged', req, {
        withCredentials: true,
      })
      .pipe(
        catchError((err) => {
          // سيب الـ Global ErrorHandler يمسكه
          throw err;
        })
      );
  }
  /** يعيد Builder جاهز */
  getPagedBuilder<TProjection = Model>(): PagedQueryBuilder<
    TProjection,
    Extract<keyof TProjection, string>
  > {
    return paged<TProjection>();
  }

  /** 🔹 يقبل PagedRequest وينفذه (بس wrapper على getPaged) */
  executePaged(req: PagedRequest): Observable<PagedResult<Model>> {
    return this.getPaged(req);
  }
  @CastResponse(undefined, { fallback: '$pagination' })
  loadPaginatedSP(
    paginationParams?: PaginationParams,
    filterOptions?: OptionsContract | undefined
  ): Observable<PaginatedList<Model>> {
    const httpParams = new HttpParams({
      fromObject: paginationParams as unknown as never,
    });
    filterOptions = genericDateOnlyConvertor(filterOptions);
    return this.http
      .post<PaginatedListResponseData<Model>>(
        this.getUrlSegment() + '/GetWithPagingSP',
        filterOptions || {},
        {
          params: httpParams, // <-- query string
          withCredentials: true,
        }
      )
      .pipe(
        map((response) => {
          return {
            list: response.data.list as Model[],
            paginationInfo: response.data.paginationInfo,
          };
        })
      )
      .pipe(
        catchError((err) => {
          // Let the global ErrorHandler handle it
          throw err;
        })
      );
  }

  @CastResponse(undefined, { fallback: '$pagination' })
  loadPaginated(
    paginationParams?: PaginationParams,
    filterOptions?: OptionsContract | undefined
  ): Observable<PaginatedList<Model>> {
    const httpParams = new HttpParams({
      fromObject: paginationParams as unknown as never,
    });
    filterOptions = genericDateOnlyConvertor(filterOptions);
    return this.http
      .post<PaginatedListResponseData<Model>>(
        this.getUrlSegment() + '/pagination',
        filterOptions || {},
        {
          params: httpParams, // <-- query string
          withCredentials: true,
        }
      )
      .pipe(
        map((response) => {
          return {
            list: response.data.list as Model[],
            paginationInfo: response.data.paginationInfo,
          };
        })
      )
      .pipe(
        catchError((err) => {
          // Let the global ErrorHandler handle it
          throw err;
        })
      );
  }

  @CastResponse()
  @HasInterception
  create(@InterceptParam() model: Model): Observable<Model> {
    return this.http.post<Model>(this.getUrlSegment(), model, { withCredentials: true });
  }
  @CastResponse()
  @HasInterception
  saveDraft(model: Model): Observable<Model> {
    return this.http.post<Model>(this.getUrlSegment() + '/draft', model, { withCredentials: true });
  }
  @CastResponse()
  @HasInterception
  update(@InterceptParam() model: Model): Observable<Model> {
    return this.http.put<Model>(this.getUrlSegment(), model, { withCredentials: true });
  }
  @CastResponse()
  @HasInterception
  getDraft(requestNumber: string) {
    return this.http
      .get<
        ResponseData<Model>
      >(this.getUrlSegment() + '/draft/' + requestNumber, { withCredentials: true })
      .pipe(map((r) => r.data));
  }

  @CastResponse()
  delete(id: PrimaryKey): Observable<Model> {
    return this.http.delete<Model>(this.getUrlSegment() + '/' + id, { withCredentials: true }).pipe(
      catchError((err) => {
        // Let the global ErrorHandler handle it
        throw err;
      })
    );
  }

  @CastResponse()
  getById(id: PrimaryKey): Observable<Model> {
    return this.http
      .get<ResponseData<Model>>(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }
}
