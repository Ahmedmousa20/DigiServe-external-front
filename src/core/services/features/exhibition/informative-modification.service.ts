import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Injectable } from '@angular/core';
import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponseContainer } from 'cast-response';
import { Observable, switchMap, of, map } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => InformativeModification,
  },
  $pagination: {
    model: () => PaginatedList<InformativeModification>,
    unwrap: 'data',
    shape: { 'list.*': () => InformativeModification },
  },
})
@Injectable({
  providedIn: 'root',
})
export class InformativeModificationService extends BaseCrudService<InformativeModification> {
  override serviceName: string = 'InformativeModificationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.INFORMATIVE_MODIFICATION;
  }

  getInfoByRequestNumber(requestNumber: string): Observable<InformativeModification> {
   return this.http
     .get<
       ResponseData<InformativeModification>
     >(`${this.getUrlSegment()}/getByRequestNumber/${requestNumber}`, { withCredentials: true })
     .pipe(map((res) => res.data));

  }
}
