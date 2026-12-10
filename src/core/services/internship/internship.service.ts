import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { catchError, map, Observable } from 'rxjs';
import { Internship } from '@shared/models/features/internship/internship';
import { InternshipReadModel } from '@shared/models/features/internship/internship/internship-readmodel';

@CastResponseContainer({
  $default: {
    model: () => Internship,
  },
  $pagination: {
    model: () => PaginatedList<Internship>,
    unwrap: 'data',
    shape: { 'list.*': () => Internship },
  },
})
@Injectable({
  providedIn: 'root',
})
export class InternshipService extends BaseCrudService<any> {
  override serviceName: string = 'InternshipService';

  override getUrlSegment(): string {
    return this.urlService.URLS.INTERNSHIP;
  }

  /**
   * Get complete internship data by request number
   * @param requestNumber - The internship request number (e.g., WRK-0173110178a84bf3bd1a98a9f64ca7f6)
   * @returns Observable<Internship> - Complete internship data
   */
  @CastResponse()
  getComplete(requestNumber: string): Observable<Internship> {
    return this.http
      .get<
        ResponseData<Internship>
      >(`${this.getUrlSegment()}/complete/${requestNumber}`, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          // rethrow properly for RxJS
          throw err;
        })
      );
  }
  @CastResponse(() => InternshipReadModel)
  getInternshipPreview(requestNumber: string | null): Observable<InternshipReadModel> {
    return this.http
      .get<ResponseData<InternshipReadModel>>(`${this.getUrlSegment()}/preview/${requestNumber}`, { withCredentials: true })
      .pipe(map((res) => res.data));
  }
}
