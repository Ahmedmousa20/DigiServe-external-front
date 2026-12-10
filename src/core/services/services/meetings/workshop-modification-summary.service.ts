import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';

import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';
import { WorkshopModificationSummaryReadModel } from '@shared/models/Services/workshops/modification/readModels/workshop-modification-summary-read-model';

@CastResponseContainer({
  $default: {
    model: () => WorkshopModificationSummaryReadModel,
  },
  $pagination: {
    model: () => PaginatedList<WorkshopModificationSummaryReadModel>,
    unwrap: 'data',
    shape: { 'list.*': () => WorkshopModificationSummaryReadModel },
  },
})
@Injectable({
  providedIn: 'root',
})
export class WorkshopModificationSummaryService extends BaseCrudService<WorkshopModificationSummaryReadModel> {
  override serviceName: string = 'WorkshopModificationSummaryService';

  override getUrlSegment(): string {
    // must exist in your UrlService mapping
    return this.urlService.URLS.WORKSHOP_MODIFICATION_SUMMARY;
  }
  /**
   * Retrieves a workshop modification summary by workshop ID.
   * Example endpoint: /api/workshop-modification/{id}/summary
   */
  @CastResponse()
  getSummaryByWorkshopId(requestNumber: string): Observable<WorkshopModificationSummaryReadModel> {
    return this.http
      .get<any>(`${this.getUrlSegment()}/summary/${requestNumber}`, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<WorkshopModificationSummaryReadModel>) => {
          const data = (response as any)?.data ?? response;
          return of(data as WorkshopModificationSummaryReadModel);
        })
      );
  }
}
