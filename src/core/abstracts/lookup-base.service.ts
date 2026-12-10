import { Region } from '@shared/models/features/lookups/region/region';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, switchMap, of } from 'rxjs';
import { BaseCrudService } from './base-crud-service';
import { BaseLookupModel, LookupTypeModel } from '@features/lookups/base-lookup-model';
import { HttpParams } from '@angular/common/http';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
@CastResponseContainer({
  $lookup: {
    model: () => BaseLookupModel,
    unwrap: 'data',
    shape: { data: () => BaseLookupModel },
  },
})
@Injectable({
  providedIn: 'root',
})
export abstract class LookupBaseService<T, TKEY> extends BaseCrudService<T, TKEY> {
  abstract getUrlSegmentLookup(): string;
  abstract getUrlSegmentSubLookup(): string;
     getUrlSegmentCapabilitiesHeadquarters() {
    return this.urlService.URLS.CAPABILITIES_HEAD_QUARTERS;
  }
      getUrlSegmentHalls(): string {
    return this.urlService.URLS.HALLS;
  }
  @CastResponse(undefined, { fallback: '$lookup' })
  getLookup(): Observable<BaseLookupModel[]> {
    return this.http
      .get<ListResponseData<BaseLookupModel>>(this.getUrlSegment() + '/' + 'lookup', {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<BaseLookupModel>) => {
          return of(response.data);
        })
      );
  }

  // get lookup type by id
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
  // get subLookup type by id of lookup
  getSubLookupByLookupId(lookupId: number): Observable<LookupTypeModel[]> {
    const params = new HttpParams().set('lookupId', lookupId);
    return this.http
      .get<ListResponseData<LookupTypeModel>>(this.getUrlSegmentSubLookup(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<LookupTypeModel>) => {
          return of(response.data);
        })
      );
  }

  // get all active subLookups whose parent lookup is of the given lookup type
  // (e.g. pass REGION to get every city sub-lookup across all regions as a flat list)
  getSubLookupByLookupTypeId(lookupTypeId: number): Observable<LookupTypeModel[]> {
    const params = new HttpParams().set('lookupTypeId', lookupTypeId);
    return this.http
      .get<ListResponseData<LookupTypeModel>>(this.urlService.URLS.SUB_LOOKUP_BY_TYPE, {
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

   // get lookup type by id

}
