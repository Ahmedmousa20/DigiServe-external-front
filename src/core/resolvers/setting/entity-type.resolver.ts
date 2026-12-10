import { EntityType } from '@shared/models/features/setting/EntityType/entity-type';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { EntityTypeService } from '@core/services/setting/entity-type.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const entityTypeResolver: ResolveFn<PaginatedList<EntityType>> = () => {
  const filterOptions = {
    isActive: true ? true : true,
  };

  const entityTypeService = inject(EntityTypeService);
  return entityTypeService.loadPaginated(new PaginationParams(), filterOptions);
};
