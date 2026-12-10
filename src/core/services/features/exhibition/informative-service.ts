import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupBaseService } from '@core/abstracts/lookup-base.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { City } from '@shared/models/features/lookups/city/city';
import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => Informative,
  },
  $pagination: {
    model: () => PaginatedList<Informative>,
    unwrap: 'data',
    shape: { 'list.*': () => Informative },
  },
})
@Injectable({
  providedIn: 'root',
})
export class InformativeService extends BaseCrudService<Informative> {
  override serviceName: string = 'InformativeService';
  override getUrlSegment(): string {
    return this.urlService.URLS.INFORMATIVE;
  }
  getUrlSegmentLookup(): string {
    return this.urlService.URLS.LOOKUP_TYPE;
  }

  @HasInterception
  updateInformativeInternal(dto: Informative): Observable<Informative> {
    return this.http
      .put<Informative>(this.getUrlSegment() + '/InformativeInternal', dto, {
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
  updateInformativePreviewInternal(dto: InformativePreview): Observable<InformativePreview> {
    return this.http
      .put<InformativePreview>(this.getUrlSegment() + '/InformativeInternal', dto, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response),
        catchError((err) => {
          throw err;
        })
      );
  }

  getUrlSegmentCapabilitiesHeadquarters() {
    return this.urlService.URLS.CAPABILITIES_HEAD_QUARTERS;
  }
  getUrlSegmentCapabilitiesHeadquartersOnly() {
    return this.urlService.URLS.CAPABILITIES_HEAD_QUARTERS_;
  }
  getUrlSegmentHalls(): string {
    return this.urlService.URLS.HALLS;
  }
  getUrlSegmentManger(): string {
    return this.urlService.URLS.MANAGER;
  }
  getUrlSegmentRequestActionLogs(): string {
    return this.urlService.URLS.RequestActionLogs;
  }
  getLookupTypeId(lookupTypeId: number): Observable<LookupTypeModel[]> {
    const params = new HttpParams().set('lookupTypeId', lookupTypeId);
    return this.http
      .get<ListResponseData<LookupTypeModel>>(this.getUrlSegmentLookup(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<LookupTypeModel>) => {
          return of(response.data);
        })
      );
  }
  getCapabilitiesHeadquarters(fkCityId: number): Observable<any[]> {
    const params = new HttpParams().set('FkCityId', fkCityId);
    return this.http
      .get<ListResponseData<any>>(this.getUrlSegmentCapabilitiesHeadquarters(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }
  // THIS IS USED TO GET CAPABILITIES HEADQUARTERS BY CATEGORY ID AND CITY ID AND (THIS IS USED IN THE LOCATION STEP)
  getCapabilitiesHeadquartersByCategory(fkCityId: number, fkLocationCtegoryId: number): Observable<any[]> {
    const params = new HttpParams()
      .set('FkCityId', fkCityId)
      .set('FkLocationCategoryId', fkLocationCtegoryId);

    return this.http
      .get<ListResponseData<any>>(this.getUrlSegmentCapabilitiesHeadquarters(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }
  getCapailityById(id: any): Observable<any> {
    return this.http
      .get<ListResponseData<any>>(this.getUrlSegmentCapabilitiesHeadquartersOnly() + '/' + id, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }

  getHalls(LocationId: number): Observable<any[]> {
    const params = new HttpParams().set('LocationId', LocationId);
    return this.http
      .get<ListResponseData<any>>(this.getUrlSegmentHalls(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }
  // add manager in manager owner details step
  addManager(manager: any) {
    return this.http.post(this.getUrlSegmentManger(), manager, {
      withCredentials: true,
    });
  }
  getManager() {
    return this.http.get(this.getUrlSegmentManger() + '/list', {
      withCredentials: true,
    });
  }
  getInfoById(id: number): Observable<Informative[]> {
    return this.http
      .get<ListResponseData<Informative>>(this.getUrlSegment() + '/' + id, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<Informative>) => {
          return of(response.data);
        })
      );
  }
  getInfoByRequestNumber(requestNumber: string): Observable<Informative> {
    return this.http
      .get<ResponseData<Informative>>(this.getUrlSegment() + '/' + requestNumber, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ResponseData<Informative>) => {
          return of(response.data);
        })
      );
  }

  getDetailsByRequestNumber(requestNumber: string): Observable<Informative> {
    return this.http
      .get<
        ResponseData<Informative>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  getInformativeModificationByRequestNumber(requestNumber: string): Observable<Informative> {
    return this.http
      .get<
        ResponseData<Informative>
      >(this.getUrlSegment() + '-modification/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }

  // addCivilDefenseDocument(data:any): Observable<any> {
  //   return this.http
  //     .put<
  //       ResponseData<any>
  //     >(this.getUrlSegment() + '/civil-defense-document' , data, { withCredentials: true })
  //     .pipe(switchMap((response) => of(response.data)));
  // }
  addInformativeCivilDefenseDocument(data: any) {
    return this.http.put(this.getUrlSegment() + '/civil-defense-document', data, {
      withCredentials: true,
    });
  }
  getLastLogByRequestNumber(requestNumber: string): Observable<any> {
    return this.http
      .get<any>(
        `${this.getUrlSegmentRequestActionLogs()}/LastLogByRequestNumber/${requestNumber}`,
        {
          withCredentials: true,
        }
      )
      .pipe(
        catchError((err) => {
          throw err;
        })
      );
  }
}
