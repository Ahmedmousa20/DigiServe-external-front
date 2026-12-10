import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { Conference } from '@shared/models/features/summit/conference/conference';
import { ConferencePreview } from '@shared/models/features/summit/conference/conference-preview';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
@CastResponseContainer({
  $default: {
    model: () => Conference,
  },
  $pagination: {
    model: () => PaginatedList<Conference>,
    unwrap: 'data',
    shape: { 'list.*': () => Conference },
  },
})
@Injectable({
  providedIn: 'root',
})
export class ConferenceService extends BaseCrudService<Conference> {
  override serviceName: string = 'ConferenceService';

  override getUrlSegment(): string {
    return this.urlService.URLS.CONFERENCE;
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateConferenceInternal(dto: SummitPreview): Observable<SummitPreview> {
    return this.http
      .put<SummitPreview>(this.getUrlSegment() + '/ConferenceInternal', dto, {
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
  // updateConferencePreviewInternal(
  //   dto: ConferencePreview
  // ): Observable<ConferencePreview> {
  //   return this.http
  //     .put<ConferencePreview>(
  //       this.getUrlSegment() + '/ConferenceInternal',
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

  addConferenceManager(manager: any) {
    return this.http.post(this.urlService.URLS.MANAGER, manager, { withCredentials: true });
  }

  getConferenceManagers() {
    return this.http.get(this.urlService.URLS.MANAGER + '/list', { withCredentials: true });
  }

  // ===================== GET BY ID / REQUEST =====================

  getConferenceById(id: number): Observable<Conference[]> {
    return this.http
      .get<ListResponseData<Conference>>(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getConferenceByRequestNumber(requestNumber: string): Observable<Conference> {
    return this.http
      .get<
        ResponseData<Conference>
      >(this.getUrlSegment() + '/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getConferenceDetailsByRequestNumber(requestNumber: string): Observable<ConferencePreview> {
    return this.http
      .get<
        ResponseData<ConferencePreview>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getConferenceModificationByRequestNumber(requestNumber: string): Observable<Conference> {
    return this.http
      .get<
        ResponseData<Conference>
      >(this.getUrlSegment() + '-modification/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  addConferenceCivilDefenseDocument(data: any) {
    return this.http.put(this.getUrlSegment() + '/civil-defense-document', data, {
      withCredentials: true,
    });
  }
}
