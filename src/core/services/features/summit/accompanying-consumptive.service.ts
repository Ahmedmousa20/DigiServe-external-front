import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Consumptive } from '@shared/models/features/exhibition/consumptive/consumptive';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview'; // Keep or find equivalent if exists, likely shared
import { AccompanyingConsumptive } from '@shared/models/features/summit/accompanying-consumptive/accompanying-consumptive';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';

@CastResponseContainer({
  $default: {
    model: () => AccompanyingConsumptive,
  },
  $pagination: {
    model: () => PaginatedList<AccompanyingConsumptive>,
    unwrap: 'data',
    shape: { 'list.*': () => AccompanyingConsumptive },
  },
})
@Injectable({
  providedIn: 'root',
})
export class AccompanyingConsumptiveService extends BaseCrudService<AccompanyingConsumptive> {
  override serviceName: string = 'AccompanyingConsumptiveService';

  override getUrlSegment(): string {
    return this.urlService.URLS.ACCOMPANYING_CONSUMPTIVE; // Ensure this URL constant exists or will be added
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateAccompanyingConsumptiveInternal(dto: SummitPreview): Observable<SummitPreview> {
    return this.http
      .put<SummitPreview>(this.getUrlSegment() + '/AccompanyingConsumptiveInternal', dto, {
        withCredentials: true,
      })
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
  ): Observable<SummitPreview> {
    // Start with CommercialPreview if ConsumptivePreview doesn't exist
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

  getAccompanyingConsumptiveModificationByRequestNumber(
    requestNumber: string
  ): Observable<AccompanyingConsumptive> {
    return this.http
      .get<
        ResponseData<AccompanyingConsumptive>
      >(this.getUrlSegment() + '-modification/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  addAccompanyingConsumptiveCivilDefenseDocument(data: any) {
    return this.http.put(this.getUrlSegment() + '/civil-defense-document', data, {
      withCredentials: true,
    });
  }
}
