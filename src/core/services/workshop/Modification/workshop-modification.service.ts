import { PagedResult } from '@shared/models/shared/response/getPaged/paged-request';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Injectable } from '@angular/core';
import { WorkShopModification } from '@shared/models/features/workshop/Modification/workshopModification';
import { WorkShopModificationDetails } from '@shared/models/features/workshop/Modification/workshopModification-details';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { CastResponse, CastResponseContainer, HasInterception, InterceptParam } from 'cast-response';
import { Observable } from 'rxjs';
@CastResponseContainer({
  $default: {
    model: () => WorkShopModification,
  },
  $pagination: {
    model: () => PaginatedList<WorkShopModification>,
    unwrap: 'data',
    shape: { 'list.*': () => WorkShopModification },
  },
})
@Injectable({ providedIn: 'root' })
export class WorkshopModificationService extends BaseCrudService<any> {
  override serviceName: string = 'WorkshopModificationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.WORKSHOPMODIFICATION;
  }

 @CastResponse()
  @HasInterception
   override update(@InterceptParam() model: any): Observable<any> {
      return this.http.put<any>(this.getUrlSegment() + '/update', model, { withCredentials: true });
    }
}
