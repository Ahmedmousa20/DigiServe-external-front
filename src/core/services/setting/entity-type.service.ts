import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { EntityType } from '@shared/models/features/setting/EntityType/entity-type';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => EntityType,
  },
  $pagination: {
    model: () => PaginatedList<EntityType>,
    unwrap: 'data',
    shape: { 'list.*': () => EntityType },
  },
})

@Injectable({ providedIn: 'root' })
export class EntityTypeService extends BaseCrudService<EntityType> {

 override serviceName: string = 'EntityTypeService';

  override getUrlSegment(): string {
    return this.urlService.URLS.ENTITY_TYPE;
  }
}
