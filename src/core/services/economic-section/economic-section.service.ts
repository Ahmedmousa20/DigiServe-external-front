import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => EconomicSection,
  },
  $list: {
    model: () => EconomicSection,
    unwrap: 'data',
    shape: { 'data.*': () => EconomicSection },
  },
  $pagination: {
    model: () => PaginatedList<EconomicSection>,
    unwrap: 'data',
    shape: { 'list.*': () => EconomicSection },
  },
})
@Injectable({
  providedIn: 'root',
})
export class EconomicSectionService extends BaseCrudService<any> {
  override serviceName: string = 'EconomicSectionService';

  override getUrlSegment(): string {
    return this.urlService.URLS.ECONOMIC_SECTIONS;
  }

  @CastResponse(undefined, { fallback: '$list' })
  getAll(): Observable<EconomicSection[]> {
    return this.http
      .get<ListResponseData<EconomicSection>>(this.getUrlSegment(), {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<EconomicSection>) => {
          return of(response.data);
        })
      );
  }
}
