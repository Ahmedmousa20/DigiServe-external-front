import { SubService } from '@shared/models/master/sub-service/subService';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { SubServiceService } from '@core/services/lookups/sub-service.service';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';

export const subServiceResolver: ResolveFn<PaginatedList<SubService>> = (
  route: ActivatedRouteSnapshot
) => {
  const subServiceService = inject(SubServiceService);
  const id = route.paramMap.get('id');
  const filterOptions = {
    fkMainServiceId: id ? +id : undefined,
  };
  return subServiceService.loadPaginatedSP(new PaginationParams(), filterOptions);
};
