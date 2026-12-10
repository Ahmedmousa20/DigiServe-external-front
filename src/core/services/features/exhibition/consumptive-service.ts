import { BaseCrudService } from '@core/abstracts/base-crud-service';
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
import { Consumptive } from '@shared/models/features/exhibition/consumptive/consumptive';
import { ConsumptivePreview } from '@shared/models/features/exhibition/consumptive/consumptive-preview';

@CastResponseContainer({
  $default: {
    model: () => Consumptive,
  },
  $pagination: {
    model: () => PaginatedList<Consumptive>,
    unwrap: 'data',
    shape: { 'list.*': () => Consumptive },
  },
})
@Injectable({
  providedIn: 'root',
})
export class ConsumptiveService extends BaseCrudService<Consumptive> {
  override serviceName: string = 'ConsumptiveService';

  override getUrlSegment(): string {
    return this.urlService.URLS.CONSUMPTIVE;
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

  addConsumptiveManager(manager: any) {
    return this.http.post(this.urlService.URLS.MANAGER, manager, { withCredentials: true });
  }

  getConsumptiveManagers() {
    return this.http.get(this.urlService.URLS.MANAGER + '/list', { withCredentials: true });
  }

  // ===================== GET BY ID / REQUEST =====================

  getConsumptiveById(id: number): Observable<Consumptive[]> {
    return this.http
      .get<
        ListResponseData<Consumptive>
      >(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getConsumptiveByRequestNumber(requestNumber: string): Observable<Consumptive> {
    return this.http
      .get<
        ResponseData<Consumptive>
      >(this.getUrlSegment() + '/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getConsumptiveDetailsByRequestNumber(requestNumber: string): Observable<ConsumptivePreview> {
    return this.http
      .get<
        ResponseData<ConsumptivePreview>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getConsumptiveModificationByRequestNumber(requestNumber: string): Observable<Consumptive> {
    return this.http
      .get<
        ResponseData<Consumptive>
      >(this.getUrlSegment() + '-modification/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  addConsumptiveCivilDefenseDocument(data:any) {
    return this.http.put(this.getUrlSegment() + '/civil-defense-document', data, {
      withCredentials: true,
    });
  }
}
