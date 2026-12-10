import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer, HasInterception } from 'cast-response';
import { Observable, map, catchError, of, switchMap } from 'rxjs';
import { Visa } from '@shared/models/features/visa/visa';
import { ResponseData } from '@shared/models/shared/response/response-data';

@CastResponseContainer({
  $default: {
    model: () => Visa,
  },
  $pagination: {
    model: () => PaginatedList<Visa>,
    unwrap: 'data',
    shape: { 'list.*': () => Visa },
  },
})
@Injectable({
  providedIn: 'root',
})
export class VisaService extends BaseCrudService<Visa> {
  override serviceName: string = 'VisaService';

  override getUrlSegment(): string {
    return this.urlService.URLS.VISA;
  }

  @HasInterception
  updateVisaInternal(dto: Visa): Observable<Visa> {
    return this.http
      .put<Visa>(this.getUrlSegment() + '/VisaInternal', dto, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response),
        catchError((err) => {
          throw err;
        })
      );
  }

  // getVisaByRequestNumber(requestNumber: string): Observable<Visa> {
  //   return this.http
  //     .get<
  //       ResponseData<Visa>
  //     >(this.getUrlSegment() + '/' + requestNumber, { withCredentials: true })
  //     .pipe(switchMap((response) => of(response.data)));
  // }
  getVisaByRequestNumber(
    requestNumber: string,
    fkServiceId: number,
    isCreate: boolean
  ): Observable<Visa> {
    return this.http
      .get<ResponseData<Visa>>(`${this.getUrlSegment()}/${requestNumber}`, {
        params: {
          fkServiceId,
          isCreate,
        },
        withCredentials: true,
      })
      .pipe(switchMap((response) => of(response.data)));
  }

  getVisaDetailsByRequestNumber(requestNumber: string, fkServiceId: number): Observable<Visa> {
    return this.http
      .get<ResponseData<Visa>>(`${this.getUrlSegment()}/details/${requestNumber}`, {
        params: {
          fkServiceId: fkServiceId.toString(),
        },
        withCredentials: true,
      })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }
}
