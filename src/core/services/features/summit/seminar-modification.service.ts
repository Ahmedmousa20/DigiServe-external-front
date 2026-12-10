import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { Seminar } from '@shared/models/features/summit/seminar/seminar';
import { SeminarModification } from '@shared/models/features/summit/seminar/seminar-modification';

@CastResponseContainer({
  $default: {
    model: () => SeminarModification,
  },
  $pagination: {
    model: () => PaginatedList<SeminarModification>,
    unwrap: 'data',
    shape: { 'list.*': () => SeminarModification },
  },
})
@Injectable({
  providedIn: 'root',
})
export class SeminarModificationService extends BaseCrudService<SeminarModification> {
  override serviceName: string = 'SeminarModificationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.SEMINAR_MODIFICATION;
  }

  // ===================== LOOKUPS =====================
  getLookupTypeId(lookupTypeId: number): Observable<LookupTypeModel[]> {
    const params = new HttpParams().set('lookupTypeId', lookupTypeId);
    return this.http
      .get<
        ListResponseData<LookupTypeModel>
      >(this.urlService.URLS.LOOKUP_TYPE, { params, withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  // ===================== HALLS =====================
  getHalls(locationId: number): Observable<any[]> {
    const params = new HttpParams().set('LocationId', locationId);
    return this.http
      .get<ListResponseData<any>>(this.urlService.URLS.HALLS, { params, withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  // ===================== GET BY ID / REQUEST =====================
  getSeminarModificationById(id: number): Observable<Seminar[]> {
    return this.http
      .get<ListResponseData<Seminar>>(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getSeminarModificationByRequestNumber(requestNumber: string): Observable<Seminar> {
    return this.http
      .get<
        ResponseData<Seminar>
      >(this.getUrlSegment() + '/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getSeminarModificationDetailsByRequestNumber(requestNumber: string): Observable<Seminar> {
    return this.http
      .get<
        ResponseData<Seminar>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  updateName(
    requestNumber: string,
    payload: { nameAr: string; nameEn?: string; shortName?: string }
  ): Observable<ResponseData<any>> {
    return this.http.patch<ResponseData<any>>(
      `${this.getUrlSegment()}/${requestNumber}/name`,
      payload
    );
  }

  updateDate(requestNumber: string, payload: any): Observable<ResponseData<any>> {
    return this.http.patch<ResponseData<any>>(
      `${this.getUrlSegment()}/${requestNumber}/date`,
      payload
    );
  }
}
