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
import { Workshop } from '@shared/models/features/meeting/workshop/workshop';

@CastResponseContainer({
  $default: {
    model: () => Workshop,
  },
  $pagination: {
    model: () => PaginatedList<Workshop>,
    unwrap: 'data',
    shape: { 'list.*': () => Workshop },
  },
})
@Injectable({
  providedIn: 'root',
})
export class WorkshopService extends BaseCrudService<Workshop> {
  override serviceName: string = 'WorkshopService';

  override getUrlSegment(): string {
    return this.urlService.URLS.WORKSHOP;
  }

     getUrlSegmentWorkshopModification(): string {
    return this.urlService.URLS.WORKSHOPMODIFICATION;
  }
  // ===================== UPDATE =====================

  @HasInterception
  updateWorkshopInternal(dto: Workshop): Observable<Workshop> {
    return this.http
      .put<Workshop>(this.getUrlSegment() + '/WorkshopInternal', dto, {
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

  addWorkshopManager(manager: any) {
    return this.http.post(this.urlService.URLS.MANAGER, manager, { withCredentials: true });
  }

  getWorkshopManagers() {
    return this.http.get(this.urlService.URLS.MANAGER + '/list', { withCredentials: true });
  }

  // ===================== GET BY ID / REQUEST =====================

  getWorkshopById(id: number): Observable<Workshop[]> {
    return this.http
      .get<ListResponseData<Workshop>>(this.getUrlSegment() + '/' + id, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getWorkshopByRequestNumber(requestNumber: string): Observable<Workshop> {
    return this.http
      .get<
        ResponseData<Workshop>
      >(this.getUrlSegment() +  '/complete'+ '/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  getWorkshopDetailsByRequestNumber(requestNumber: string): Observable<Workshop> {
    return this.http
      .get<
        ResponseData<Workshop>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getWorkshopModificationByRequestNumber(requestNumber: string): Observable<Workshop> {
    return this.http
      .get<
        ResponseData<Workshop>
      >(this.getUrlSegmentWorkshopModification() + '/complete/' +  requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }
}
