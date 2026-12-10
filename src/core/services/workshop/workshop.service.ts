import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { catchError, map, Observable } from 'rxjs';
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
export class WorkshopService extends BaseCrudService<any> {
  override serviceName: string = 'WorkshopService';

  override getUrlSegment(): string {
    return this.urlService.URLS.WORKSHOP;
  }

  /**
   * Get complete workshop data by request number
   * @param requestNumber - The workshop request number (e.g., WRK-0173110178a84bf3bd1a98a9f64ca7f6)
   * @returns Observable<Workshop> - Complete workshop data
   */
  @CastResponse()
  getComplete(requestNumber: string): Observable<Workshop> {
    return this.http
      .get<
        ResponseData<Workshop>
      >(`${this.getUrlSegment()}/complete/${requestNumber}`, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          // rethrow properly for RxJS
          throw err;
        })
      );
  }

  getWorkshopPreview(requestNumber: string | null) {
    return this.http
      .get<any>(`${this.getUrlSegment()}/preview/${requestNumber}`, { withCredentials: true })
      .pipe(map((res) => res.data));
  }



}
