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
import { Internship } from '@shared/models/features/meeting/internship/internship';

@CastResponseContainer({
  $default: {
    model: () => Internship,
  },
  $pagination: {
    model: () => PaginatedList<Internship>,
    unwrap: 'data',
    shape: { 'list.*': () => Internship },
  },
})
@Injectable({
  providedIn: 'root',
})
export class InternshipService extends BaseCrudService<Internship> {
  override serviceName: string = 'InternshipService';

  override getUrlSegment(): string {
    return this.urlService.URLS.INTERNSHIP;
  }
  getUrlSegmentInternshipModification(): string {
    return this.urlService.URLS.INTERNSHIP_MODIFICATION;
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateInternshipInternal(dto: Internship): Observable<Internship> {
    return this.http
      .put<Internship>(this.getUrlSegment() + '/InternshipInternal', dto, {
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

  addInternshipManager(manager: any) {
    return this.http.post(this.urlService.URLS.MANAGER, manager, { withCredentials: true });
  }

  getInternshipManagers() {
    return this.http.get(this.urlService.URLS.MANAGER + '/list', { withCredentials: true });
  }

  // ===================== GET BY ID / REQUEST =====================

  getInternshipById(id: number): Observable<Internship[]> {
    return this.http
      .get<ListResponseData<Internship>>(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getInternshipByRequestNumber(requestNumber: string): Observable<Internship> {
    return this.http
      .get<
        ResponseData<Internship>
      >(this.getUrlSegment() + '/complete' + '/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getInternshipDetailsByRequestNumber(requestNumber: string): Observable<Internship> {
    return this.http
      .get<
        ResponseData<Internship>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getInternshipModificationByRequestNumber(requestNumber: string): Observable<Internship> {
    return this.http
      .get<
        ResponseData<Internship>
      >(this.getUrlSegmentInternshipModification() + '/complete/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }
}
