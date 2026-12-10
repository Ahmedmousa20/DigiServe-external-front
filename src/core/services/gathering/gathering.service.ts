import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Gathering } from '@/models/features/gathering/gathering';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { ResponseData } from '@/models/shared/response/response-data';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => Gathering,
  },
  $pagination: {
    model: () => PaginatedList<Gathering>,
    unwrap: 'data',
    shape: { 'list.*': () => Gathering },
  },
})
@Injectable({
  providedIn: 'root',
})
export class GatheringService extends BaseCrudService<any> {
  override serviceName: string = 'GatheringService';

  override getUrlSegment(): string {
    return this.urlService.URLS.GATHERING;
  }

  /**
   * Get complete gathering data by request number
   * @param requestNumber - The gathering request number (e.g., GTH-0173110178a84bf3bd1a98a9f64ca7f6)
   * @returns Observable<Gathering> - Complete gathering data
   */
  @CastResponse()
  getComplete(requestNumber: string): Observable<Gathering> {
    return this.http
      .get<
        ResponseData<Gathering>
      >(`${this.getUrlSegment()}/complete/${requestNumber}`, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          // rethrow properly for RxJS
          throw err;
        })
      );
  }

  getGatheringPreview(requestNumber: string | null) {
    return this.http
      .get<any>(`${this.getUrlSegment()}/preview/${requestNumber}`, { withCredentials: true })
      .pipe(map((res) => res.data));
  }

  getGatheringModificationByRequestNumber(requestNumber: string): Observable<Gathering> {
    return this.http
      .get<
        ResponseData<Gathering>
      >(this.getUrlSegment() + '-modification/' + requestNumber, { withCredentials: true })
      .pipe(switchMap((response) => of(response.data)));
  }
}