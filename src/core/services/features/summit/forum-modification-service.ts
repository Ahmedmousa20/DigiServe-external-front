import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { ForumModification } from '@shared/models/features/summit/forum/forum-modification/forum-modification';
import { Forum } from '@shared/models/features/summit/forum/forum';

@CastResponseContainer({
  $default: {
    model: () => ForumModification,
  },
  $pagination: {
    model: () => PaginatedList<ForumModification>,
    unwrap: 'data',
    shape: { 'list.*': () => ForumModification },
  },
})
@Injectable({
  providedIn: 'root',
})
export class ForumModificationService extends BaseCrudService<ForumModification> {
  override serviceName: string = 'ForumService';

  override getUrlSegment(): string {
    return this.urlService.URLS.FORUM_MODIFICATION;
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateForumInternal(dto: ForumModification): Observable<ForumModification> {
    return this.http
      .put<ForumModification>(this.getUrlSegment() + '/forum-internal', dto, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response),
        catchError((err) => {
          throw err;
        })
      );
  }

  @HasInterception
  // updateForumPreviewInternal(
  //   dto: ForumPreview
  // ): Observable<ForumPreview> {
  //   return this.http
  //     .put<ForumPreview>(
  //       this.getUrlSegment() + '/ForumInternal',
  //       dto,
  //       { withCredentials: true }
  //     )
  //     .pipe(
  //       map(response => response),
  //       catchError(err => {
  //         throw err;
  //       })
  //     );
  // }

  // ===================== LOOKUPS =====================
  getLookupTypeId(lookupTypeId: number): Observable<LookupTypeModel[]> {
    const params = new HttpParams().set('lookupTypeId', lookupTypeId);
    return this.http
      .get<
        ListResponseData<LookupTypeModel>
      >(this.urlService.URLS.LOOKUP_TYPE, { params, withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  // ===================== CAPABILITIES =====================

  getCapabilitiesHeadquarters(fkCityId: number): Observable<any[]> {
    const params = new HttpParams().set('FkCityId', fkCityId);
    return this.http
      .get<
        ListResponseData<any>
      >(this.urlService.URLS.CAPABILITIES_HEAD_QUARTERS, { params, withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getCapabilityById(id: number): Observable<any> {
    return this.http
      .get<
        ListResponseData<any>
      >(this.urlService.URLS.CAPABILITIES_HEAD_QUARTERS_ + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  // ===================== HALLS =====================

  getHalls(locationId: number): Observable<any[]> {
    const params = new HttpParams().set('LocationId', locationId);
    return this.http
      .get<ListResponseData<any>>(this.urlService.URLS.HALLS, { params, withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  // ===================== MANAGERS =====================

  addForumManager(manager: any) {
    return this.http.post(this.urlService.URLS.MANAGER, manager, { withCredentials: true });
  }

  getForumManagers() {
    return this.http.get(this.urlService.URLS.MANAGER + '/list', { withCredentials: true });
  }

  // ===================== GET BY ID / REQUEST =====================

  getForumById(id: number): Observable<Forum[]> {
    return this.http
      .get<ListResponseData<Forum>>(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getForumByRequestNumber(requestNumber: string): Observable<Forum> {
    return this.http
      .get<
        ResponseData<Forum>
      >(this.getUrlSegment() + '/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getForumDetailsByRequestNumber(requestNumber: string): Observable<Forum> {
    return this.http
      .get<
        ResponseData<Forum>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getForumModificationDetailsByRequestNumber(requestNumber: string): Observable<any> {
    return this.http
      .get<
        ResponseData<any>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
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
