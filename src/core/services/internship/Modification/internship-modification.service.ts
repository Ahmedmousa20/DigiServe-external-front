import { PagedResult } from '@shared/models/shared/response/getPaged/paged-request';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Injectable } from '@angular/core';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { CastResponse, CastResponseContainer, HasInterception, InterceptParam } from 'cast-response';
import { Observable } from 'rxjs';
import { InternshipModification } from '@shared/models/features/internship/Modification/internshipModification';
@CastResponseContainer({
  $default: {
    model: () => InternshipModification,
  },
  $pagination: {
    model: () => PaginatedList<InternshipModification>,
    unwrap: 'data',
    shape: { 'list.*': () => InternshipModification },
  },
})
@Injectable({ providedIn: 'root' })
export class InternshipModificationService extends BaseCrudService<any> {
  override serviceName: string = 'InternshipModificationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.INTERNSHIPMODIFICATION;
  }

  @CastResponse()
  @HasInterception
  override update(@InterceptParam() model: any): Observable<any> {
    return this.http.put<any>(this.getUrlSegment() + '/update', model, { withCredentials: true });
  }

  @CastResponse()
  getSummaryByInternshipId(requestNumber: string): Observable<any> {
    return this.http.get<any>(this.getUrlSegment() + '/summary/' + requestNumber, {
      withCredentials: true,
    });
  }
}
