import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';

import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';
import { InternshipModificationSummaryReadModel } from '@shared/models/Services/internship/modification/readModels/InternshipCreateOrUpdateCapabilitiesHeadquarter';


@CastResponseContainer({
  $default: {
    model: () => InternshipModificationSummaryReadModel,
  },
  $pagination: {
    model: () => PaginatedList<InternshipModificationSummaryReadModel>,
    unwrap: 'data',
    shape: { 'list.*': () => InternshipModificationSummaryReadModel },
  },
})
@Injectable({
  providedIn: 'root',
})
export class InternshipModificationSummaryService extends BaseCrudService<InternshipModificationSummaryReadModel> {
  override serviceName: string = 'InternshipModificationSummaryService';

  override getUrlSegment(): string {
    // must exist in your UrlService mapping
    return this.urlService.URLS.INTERNSHIP_MODIFICATION_SUMMARY;
  }
  /**
   * Retrieves a workshop modification summary by workshop ID.
   * Example endpoint: /api/workshop-modification/{id}/summary
   */
  @CastResponse()
  getSummaryByInternshipId(requestNumber: string): Observable<InternshipModificationSummaryReadModel> {
    return this.http
      .get<any>(`${this.getUrlSegment()}/summary/${requestNumber}`, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<InternshipModificationSummaryReadModel>) => {
          const data = (response as any)?.data ?? response;
          return of(data as InternshipModificationSummaryReadModel);
        })
      );
  }
}
