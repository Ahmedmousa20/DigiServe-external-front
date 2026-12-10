import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, switchMap, of } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { BaseCrudService } from './base-crud-service';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { BaseEnumValue } from '../enums/base-enum-model';

@CastResponseContainer({
  $enum: {
    model: () => BaseEnumValue,
    unwrap: 'data',
    shape: { data: () => BaseEnumValue },
  },
})
@Injectable({
  providedIn: 'root',
})
export abstract class EnumBaseService<T, TKEY> extends BaseCrudService<T, TKEY> {
  abstract getUrlSegmentEnum(): string;

  @CastResponse(undefined, { fallback: '$enum' })
  getEnum(): Observable<BaseEnumValue[]> {
    return this.http
      .get<ListResponseData<BaseEnumValue>>(this.getUrlSegment() + '/' + 'enum', {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<BaseEnumValue>) => {
          return of(response.data);
        })
      );
  }

  //  get EnumValue by FkEnumMain
  getEnumByFkEnumMain(fkEnumMain: number): Observable<BaseEnumValue[]> {
    const params = new HttpParams().set('FkEnumMain', fkEnumMain);
    return this.http
      .get<ListResponseData<BaseEnumValue>>(this.getUrlSegmentEnum(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<BaseEnumValue>) => {
          return of(response.data);
        })
      );
  }
}
