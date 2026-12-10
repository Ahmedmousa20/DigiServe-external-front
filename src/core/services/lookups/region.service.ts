import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupBaseService } from '@core/abstracts/lookup-base.service';
import { Region } from '@shared/models/features/lookups/region/region';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { BaseLookupModel, LookupTypeModel } from '@features/lookups/base-lookup-model';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => Region,
  },
  $pagination: {
    model: () => PaginatedList<Region>,
    unwrap: 'data',
    shape: { 'list.*': () => Region },
  },
  $lookup: {
    model: () => BaseLookupModel,
    unwrap: 'data',
    shape: { data: () => BaseLookupModel },
  },
})
@Injectable({
  providedIn: 'root',
})
export class RegionService extends LookupBaseService<Region, number> {
  override getUrlSegmentLookup(): string {
    return this.urlService.URLS.LOOKUP_TYPE
  }
   override getUrlSegmentSubLookup(): string {
    return this.urlService.URLS.SUB_LOOKUP
  }
    getUrlSegmentSubLookupOnly(): string {
    return this.urlService.URLS.SUB_LOOKUP_
  }
  serviceName: string = 'RegionService';

  override getUrlSegment(): string {
    return this.urlService.URLS.REGIONS;
  }

  @CastResponse(undefined, { fallback: '$lookup' })
  getRegionsLookup(): Observable<BaseLookupModel[]> {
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

   getSubLookubById(id: any): Observable<any> {
    // const params = new HttpParams().set('id', id);
    return this.http
      .get<any>(this.getUrlSegmentSubLookupOnly() + '/' + id, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response:any) => {
          return of(response.data);
        })
      );
  }
}
