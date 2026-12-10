import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { BaseEnumValue } from '../../enums/base-enum-model';

@CastResponseContainer({
  $default: {
    model: () => BaseEnumValue,
  },
  $pagination: {
    model: () => PaginatedList<BaseEnumValue>,
    unwrap: 'data',
    shape: { 'list.*': () => BaseEnumValue },
  },
  $enum: {
    model: () => BaseEnumValue,
    unwrap: 'data',
    shape: { data: () => BaseEnumValue },
  },
})
@Injectable({
  providedIn: 'root',
})
export class EnumValueService extends BaseCrudService<BaseEnumValue, number> {
  serviceName: string = 'EnumValueService';

  override getUrlSegment(): string {
    return this.urlService.URLS.ENUM_VALUES;
  }

   getUrlSegmentOfSubEnum(): string {
    return this.urlService.URLS.SUB_ENUM_VALUES;
  }

  @CastResponse(undefined, { fallback: '$enum' })
  getEnumValuesByFkEnumMain(fkEnumMain: number): Observable<BaseEnumValue[]> {
    const params = new HttpParams().set('FkEnumMain', fkEnumMain);
    return this.http
      .get<ListResponseData<BaseEnumValue>>(
        this.getUrlSegment() ,
        { params, withCredentials: true }
      )
      .pipe(
        switchMap((response: ListResponseData<BaseEnumValue>) => {
          return of(response.data);
        })
      );
  }

  getSubEnumValuesByFkEnumValue(fkEnumValueId: number): Observable<BaseEnumValue[]> {
    const params = new HttpParams().set('fkEnumValueId', fkEnumValueId);
    return this.http
      .get<ListResponseData<BaseEnumValue>>(
        this.getUrlSegmentOfSubEnum() ,
        { params, withCredentials: true }
      )
      .pipe(
        switchMap((response: ListResponseData<BaseEnumValue>) => {
          return of(response.data);
        })
      );
  }
}
