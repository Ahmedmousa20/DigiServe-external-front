import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer, HasInterception } from 'cast-response';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Seminar } from '@shared/models/features/summit/seminar/seminar';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { AccompanyingCommercial } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial';
import { HttpParams } from '@angular/common/http';
import { Lecture } from '@shared/models/features/meeting/lecture/lecture';

@CastResponseContainer({
  $default: {
    model: () => Lecture,
  },
  $pagination: {
    model: () => PaginatedList<Lecture>,
    unwrap: 'data',
    shape: { 'list.*': () => Lecture },
  },
})
@Injectable({
  providedIn: 'root',
})
export class LectureService extends BaseCrudService<Lecture> {
  override serviceName: string = 'LectureService';

  override getUrlSegment(): string {
    return this.urlService.URLS.LECTURE;
  }

  getUrlSegmentLectureModification(): string {
    return this.urlService.URLS.LECTURE_MODIFICATION;
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateLectureInternal(dto: Lecture): Observable<Lecture> {
    return this.http
      .put<Lecture>(this.getUrlSegment() + '/LectureInternal', dto, {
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
  // updateCommercialPreviewInternal(
  //   dto: CommercialPreview
  // ): Observable<CommercialPreview> {
  //   return this.http
  //     .put<CommercialPreview>(
  //       this.getUrlSegment() + '/CommercialInternal',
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

  addLectureManager(manager: any) {
    return this.http.post(this.urlService.URLS.MANAGER, manager, { withCredentials: true });
  }

  getLectureManagers() {
    return this.http.get(this.urlService.URLS.MANAGER + '/list', { withCredentials: true });
  }

  // ===================== GET BY ID / REQUEST =====================

  getLectureById(id: number): Observable<Lecture[]> {
    return this.http
      .get<ListResponseData<Lecture>>(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getLectureByRequestNumber(requestNumber: string): Observable<Lecture> {
    return this.http
      .get<
        ResponseData<Lecture>
      >(this.getUrlSegment() + '/complete/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getLectureDetailsByRequestNumber(requestNumber: string): Observable<Lecture> {
    return this.http
      .get<
        ResponseData<Lecture>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getLectureModificationByRequestNumber(requestNumber: string): Observable<Lecture> {
    return this.http
      .get<
        ResponseData<Lecture>
      >(this.getUrlSegmentLectureModification() + '/complete/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }
}
