import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';
import { AccompanyingCommercial } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';

@CastResponseContainer({
  $default: {
    model: () => AccompanyingCommercial,
  },
  $pagination: {
    model: () => PaginatedList<AccompanyingCommercial>,
    unwrap: 'data',
    shape: { 'list.*': () => AccompanyingCommercial },
  },
})
@Injectable({
  providedIn: 'root',
})
export class AccompanyingCommercialService extends BaseCrudService<AccompanyingCommercial> {
  override serviceName: string = 'AccompanyingCommercialService';

  override getUrlSegment(): string {
    return this.urlService.URLS.ACCOMPANYING_COMMERCIAL;
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateAccompanyingCommercialInternal(dto: SummitPreview): Observable<SummitPreview> {
    return this.http
      .put<SummitPreview>(this.getUrlSegment() + '/AccompanyingCommercialInternal', dto, {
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

  addAccompanyingCommercialManager(manager: any) {
    return this.http.post(this.urlService.URLS.MANAGER, manager, { withCredentials: true });
  }

  getAccompanyingCommercialManagers() {
    return this.http.get(this.urlService.URLS.MANAGER + '/list', { withCredentials: true });
  }

  // ===================== GET BY ID / REQUEST =====================

  getAccompanyingCommercialById(id: number): Observable<AccompanyingCommercial[]> {
    return this.http
      .get<
        ListResponseData<AccompanyingCommercial>
      >(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getAccompanyingCommercialByRequestNumber(
    requestNumber: string
  ): Observable<AccompanyingCommercial> {
    
    return this.http
      .get<
        ResponseData<AccompanyingCommercial>
      >(this.getUrlSegment() + '/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getAccompanyingCommercialDetailsByRequestNumber(
    requestNumber: string
  ): Observable<SummitPreview> {
    return this.http
      .get<
        ResponseData<SummitPreview>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getAccompanyingCommercialModificationByRequestNumber(
    requestNumber: string
  ): Observable<AccompanyingCommercial> {
    return this.http
      .get<
        ResponseData<AccompanyingCommercial>
      >(this.getUrlSegment() + '-modification/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  addAccompanyingCommercialCivilDefenseDocument(data: any) {
    return this.http.put(this.getUrlSegment() + '/civil-defense-document', data, {
      withCredentials: true,
    });
  }
}
