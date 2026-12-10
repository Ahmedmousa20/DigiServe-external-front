import { PagedResult } from '@shared/models/shared/response/getPaged/paged-request';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Injectable } from '@angular/core';
import { GatheringModification } from '@shared/models/features/gathering/Modification/gatheringModification';
import { GatheringModificationDetails } from '@shared/models/features/gathering/Modification/gatheringModification-details';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import {
  CastResponse,
  CastResponseContainer,
  HasInterception,
  InterceptParam,
} from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { WorkshopModificationSummaryReadModel } from '@shared/models/Services/workshops/modification/readModels/workshop-modification-summary-read-model';
@CastResponseContainer({
  $default: {
    model: () => GatheringModification,
  },
  $pagination: {
    model: () => PaginatedList<GatheringModification>,
    unwrap: 'data',
    shape: { 'list.*': () => GatheringModification },
  },
})
@Injectable({ providedIn: 'root' })
export class GatheringModificationService extends BaseCrudService<any> {
  override serviceName: string = 'GatheringModificationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.GATHERING_MODIFICATION;
  }

  @CastResponse()
  @HasInterception
  override update(@InterceptParam() model: any): Observable<any> {
    return this.http.put<any>(this.getUrlSegment() + '/update', model, { withCredentials: true });
  }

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
