import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LectureModification } from '@shared/models/features/Lecture/modification/lectureModificationI';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { CastResponse, CastResponseContainer, HasInterception, InterceptParam } from 'cast-response';
import { Observable } from 'rxjs';
@CastResponseContainer({
  $default: {
    model: () => LectureModification,
  },
  $pagination: {
    model: () => PaginatedList<LectureModification>,
    unwrap: 'data',
    shape: { 'list.*': () => LectureModification },
  },
})
@Injectable({
  providedIn: 'root'
})
export class LectureModificationService extends BaseCrudService<any>{
override serviceName: string = 'LectureModificationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.LECTUREMODIFICATION;
  }

 @CastResponse()
  @HasInterception
   override update(@InterceptParam() model: any): Observable<any> {
      return this.http.put<any>(this.getUrlSegment() + '/update', model, { withCredentials: true });
    }
}
