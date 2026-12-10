import { BaseCrudService } from '@/abstracts/base-crud-service';
import { licenseType } from '@/models/features/gathering/forms/license-type';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => licenseType,
  },
  $pagination: {
    model: () => PaginatedList<licenseType>,
    unwrap: 'data',
    shape: { 'list.*': () => licenseType },
  },
})
@Injectable({
  providedIn: 'root',
})
export class licenseTypeService extends BaseCrudService<licenseType> {
  override serviceName: string = 'licenseTypeService';

  override getUrlSegment(): string {
    return this.urlService.URLS.GATHERING;
  }
}
