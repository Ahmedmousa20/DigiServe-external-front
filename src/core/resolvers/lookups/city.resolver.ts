import { City } from '@shared/models/features/lookups/city/city';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { CityService } from '@core/services/lookups/city.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const cityResolver: ResolveFn<PaginatedList<City>> = () => {
  const cityService = inject(CityService);
  return cityService.loadPaginated(new PaginationParams());
};
