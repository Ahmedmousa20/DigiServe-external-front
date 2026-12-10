import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Injectable } from '@angular/core';
import { Lecture } from '@shared/models/features/Lecture/Lecture';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer } from 'cast-response';
import { catchError, map, Observable } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => Lecture,
  },
  $pagination: {
    model: () => PaginatedList<Lecture>,
    unwrap: 'data',
    shape: { 'list.*': () => Lecture },
  },
})
@Injectable({
  providedIn: 'root',
})
export class LectureService extends BaseCrudService<any>{
  override serviceName: string = 'LectureService';
  override getUrlSegment(): string {
    return this.urlService.URLS.LECTURE;
  }
 getComplete(requestNumber: string): Observable<Lecture> {
    return this.http
      .get<
        ResponseData<Lecture>
      >(`${this.getUrlSegment()}/complete/${requestNumber}`, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          // rethrow properly for RxJS
          throw err;
        })
      );
  }

  getLecturePreview(requestNumber: string | null) {
    return this.http
      .get<any>(`${this.getUrlSegment()}/preview/${requestNumber}`, { withCredentials: true })
      .pipe(map((res) => res.data));
  }


}
