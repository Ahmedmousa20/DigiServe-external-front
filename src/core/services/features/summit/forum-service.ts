import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
import { Forum } from '@shared/models/features/summit/forum/forum';
import { ForumPreview } from '@shared/models/features/summit/forum/forum-preview';
@CastResponseContainer({
  $default: {
    model: () => Forum,
  },
  $pagination: {
    model: () => PaginatedList<Forum>,
    unwrap: 'data',
    shape: { 'list.*': () => Forum },
  },
})
@Injectable({
  providedIn: 'root',
})
export class ForumService extends BaseCrudService<Forum> {
  override serviceName: string = 'ForumService';

  override getUrlSegment(): string {
    return this.urlService.URLS.FORUM;
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateForumInternal(dto: SummitPreview): Observable<SummitPreview> {
    return this.http
      .put<SummitPreview>(this.getUrlSegment() + '/forum-internal', dto, {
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

  getForumDetailsByRequestNumber(requestNumber: string): Observable<ForumPreview> {
    return this.http
      .get<
        ResponseData<ForumPreview>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getForumModificationByRequestNumber(requestNumber: string): Observable<Forum> {
    return this.http
      .get<
        ResponseData<Forum>
      >(this.getUrlSegment() + '-modification/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  addForumCivilDefenseDocument(data: any) {
    return this.http.put(this.getUrlSegment() + '/civil-defense-document', data, {
      withCredentials: true,
    });
  }
}
