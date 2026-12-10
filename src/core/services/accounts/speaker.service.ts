import { WriteSpeakerModel } from './../../../shared/models/accounts/speakers/write-models/write-speaker-model';
import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { ReadSpeakerModel } from '@shared/models/accounts/speakers/read-models/read-speaker-model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { catchError, map, Observable } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => WriteSpeakerModel,
  },
  $pagination: {
    model: () => PaginatedList<WriteSpeakerModel>,
    unwrap: 'data',
    shape: { 'list.*': () => WriteSpeakerModel },
  },
})
@Injectable({
  providedIn: 'root',
})
export class SpeakerService extends BaseCrudService<WriteSpeakerModel> {
  override serviceName: string = 'SpeakerService';

  override getUrlSegment(): string {
    return this.urlService.URLS.SPEAKER;
  }

  @CastResponse()
  override create(speaker: WriteSpeakerModel): Observable<ReadSpeakerModel> {
    return this.http
      .post<
        ResponseData<ReadSpeakerModel>
      >(`${this.getUrlSegment()}`, { withCredentials: true, body: speaker })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  // getWorkshopPreview(requestNumber: string | null) {
  //   return this.http
  //     .get<any>(`${this.getUrlSegment()}/preview/${requestNumber}`, { withCredentials: true })
  //     .pipe(map((res) => res.data));
  // }
}
