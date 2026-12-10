import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { AccompanyingConsumptiveModification } from '@shared/models/features/summit/accompanying-consumptive/accompanying-consumptive-modification/accompanying-consumptive-modification';
import { AccompanyingConsumptive } from '@shared/models/features/summit/accompanying-consumptive/accompanying-consumptive';

@CastResponseContainer({
  $default: {
    model: () => AccompanyingConsumptiveModification,
  },
  $pagination: {
    model: () => PaginatedList<AccompanyingConsumptiveModification>,
    unwrap: 'data',
    shape: { 'list.*': () => AccompanyingConsumptiveModification },
  },
})
@Injectable({
  providedIn: 'root',
})
export class AccompanyingConsumptiveModificationService extends BaseCrudService<AccompanyingConsumptiveModification> {
  override serviceName: string = 'AccompanyingConsumptiveModificationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.ACCOMPANYING_CONSUMPTIVE_MODIFICATION;
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateAccompanyingConsumptiveInternal(
    dto: AccompanyingConsumptiveModification
  ): Observable<AccompanyingConsumptiveModification> {
    return this.http
      .put<AccompanyingConsumptiveModification>(
        this.getUrlSegment() + '/AccompanyingConsumptiveInternal',
        dto,
        {
          withCredentials: true,
        }
      )
      .pipe(
        map((response) => response),
        catchError((err) => {
          throw err;
        })
      );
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

  addAccompanyingConsumptiveManager(manager: any) {
    return this.http.post(this.urlService.URLS.MANAGER, manager, { withCredentials: true });
  }

  getAccompanyingConsumptiveManagers() {
    return this.http.get(this.urlService.URLS.MANAGER + '/list', { withCredentials: true });
  }

  // ===================== GET BY ID / REQUEST =====================

  getAccompanyingConsumptiveById(id: number): Observable<AccompanyingConsumptive[]> {
    return this.http
      .get<
        ListResponseData<AccompanyingConsumptive>
      >(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getAccompanyingConsumptiveByRequestNumber(
    requestNumber: string
  ): Observable<AccompanyingConsumptive> {
    return this.http
      .get<
        ResponseData<AccompanyingConsumptive>
      >(this.getUrlSegment() + '/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getAccompanyingConsumptiveDetailsByRequestNumber(
    requestNumber: string
  ): Observable<AccompanyingConsumptive> {
    return this.http
      .get<
        ResponseData<AccompanyingConsumptive>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getAccompanyingConsumptiveModificationDetailsByRequestNumber(
    requestNumber: string
  ): Observable<any> {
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
