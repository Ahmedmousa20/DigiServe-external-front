import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';

import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';
import { WorkshopModificationSummaryReadModel } from '@shared/models/Services/workshops/modification/readModels/workshop-modification-summary-read-model';
import { LectureModificationSummaryReadModel } from '@shared/models/Services/Lecture/Modification/ReadModels/lecture-modification-summary-read-model';

@CastResponseContainer({
  $default: {
    model: () => LectureModificationSummaryReadModel,
  },
  $pagination: {
    model: () => PaginatedList<LectureModificationSummaryReadModel>,
    unwrap: 'data',
    shape: { 'list.*': () => LectureModificationSummaryReadModel },
  },
})
@Injectable({
  providedIn: 'root',
})
export class LectureModificationSummaryService extends BaseCrudService<LectureModificationSummaryReadModel> {
  override serviceName: string = 'LectureModificationSummaryService';

  override getUrlSegment(): string {
    // must exist in your UrlService mapping
    return this.urlService.URLS.LECTURE_MODIFICATION_SUMMARY;
  }
  /**
   * Retrieves a lecture modification summary by lecture ID.
   * Example endpoint: /api/lecture-modification/{id}/summary
   */
  @CastResponse()
  getSummaryByLectureId(requestNumber: string): Observable<LectureModificationSummaryReadModel> {
    return this.http
      .get<any>(`${this.getUrlSegment()}/summary/${requestNumber}`, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<LectureModificationSummaryReadModel>) => {
          const data = (response as any)?.data ?? response;
          return of(data as LectureModificationSummaryReadModel);
        })
      );
  }
}
