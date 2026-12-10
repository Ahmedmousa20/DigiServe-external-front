import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Consumptive } from '@shared/models/features/exhibition/consumptive/consumptive';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { ConsumptiveModification } from '@shared/models/features/exhibition/consumptive/consumptive-modification/consumptive-modification';

@CastResponseContainer({
  $default: {
    model: () => ConsumptiveModification,
  },
  $pagination: {
    model: () => PaginatedList<ConsumptiveModification>,
    unwrap: 'data',
    shape: { 'list.*': () => ConsumptiveModification },
  },
})
@Injectable({
  providedIn: 'root',
})
export class ConsumptiveModificationService extends BaseCrudService<ConsumptiveModification> {
  override serviceName: string = 'ConsumptiveModificationService'; // Keeping service consistent if needed by BaseCrudService, or should be 'ConsumptiveModificationService'? Commercial used 'CommercialService' in its ModificationRequest service file? Let's check. Commercial used 'CommercialService'.

  override getUrlSegment(): string {
    return this.urlService.URLS.CONSUMPTIVE_MODIFICATION;
  }

  // ===================== UPDATE =====================

  @HasInterception
  updateConsumptiveInternal(dto: ConsumptiveModification): Observable<ConsumptiveModification> {
    return this.http
      .put<ConsumptiveModification>(this.getUrlSegment() + '/ConsumptiveInternal', dto, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response),
        catchError((err) => {
          throw err;
        })
      );
  }

  saveModificationDraft(payload: { requestNumber: string; jsonValue: string }): Observable<any> {
    return this.http.post(this.getUrlSegment() + '/Draft', payload, {
      withCredentials: true,
    });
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

  getConsumptiveDetailsByRequestNumber(requestNumber: string): Observable<Consumptive> {
    return this.http
      .get<
        ResponseData<Consumptive>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getConsumptiveModificationDetailsByRequestNumber(requestNumber: string): Observable<any> {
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
