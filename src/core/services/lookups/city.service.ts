import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { City } from '@shared/models/features/lookups/city/city';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => City,
  },
  $pagination: {
    model: () => PaginatedList<City>,
    unwrap: 'data',
    shape: { 'list.*': () => City },
  },
})
@Injectable({
  providedIn: 'root',
})
export class CityService extends BaseCrudService<City> {
  override serviceName: string = 'CityService';

  override getUrlSegment(): string {
    return this.urlService.URLS.CITIES;
  }
}
